import type { Extension, onConnectPayload } from "@hocuspocus/server";

/**
 * Bucket for a request whose `x-forwarded-for` is present but carries no client in its first
 * hop (`", 198.51.100.4"`). Such a header cannot stand for an address, so it is never used as
 * an IP; every request shaped that way shares this one bucket, which keeps the throttle on
 * and gives a client no bucket key it can pick per request.
 */
const MALFORMED_FORWARDED_FOR = "invalid:x-forwarded-for";

export interface ThrottleConfiguration {
	throttle: number | null | false; // how many requests within `consideredSeconds` until we're rejecting requests (setting this to 15 means the 16th request will be rejected)
	consideredSeconds: number; // how many seconds to consider (default is last 60 seconds from the current connection attempt)
	banTime: number; // for how long to ban after receiving too many requests (in minutes!)
	cleanupInterval: number; // how often to clean up the records of IPs (this won't delete ips that are still blocked or recent enough by `consideredSeconds`)
	/**
	 * Resolve the client IP yourself instead of reading `x-real-ip` / `x-forwarded-for`.
	 * Needed where the Request carries no proxy headers: a custom server that exposes the
	 * peer address out of band (e.g. `Bun.serve` with `server.requestIP(request)`), or a
	 * proxy that sets its own header (`cf-connecting-ip`, …).
	 *
	 * Return an empty string to skip throttling for that connection — see onConnect.
	 */
	getIp?: (data: onConnectPayload) => string | undefined;
}

export class Throttle implements Extension {
	configuration: ThrottleConfiguration = {
		throttle: 15,
		banTime: 5,
		consideredSeconds: 60,
		cleanupInterval: 90,
	};

	connectionsByIp: Map<string, Array<number>> = new Map();

	bannedIps: Map<string, number> = new Map();

	cleanupInterval?: NodeJS.Timeout;

	/**
	 * Constructor
	 */
	constructor(configuration?: Partial<ThrottleConfiguration>) {
		this.configuration = {
			...this.configuration,
			...configuration,
		};

		this.cleanupInterval = setInterval(
			this.clearMaps.bind(this),
			this.configuration.cleanupInterval * 1000,
		);
	}

	onDestroy() {
		if (this.cleanupInterval) {
			clearInterval(this.cleanupInterval);
		}

		return Promise.resolve();
	}

	public clearMaps() {
		this.connectionsByIp.forEach((value, key) => {
			const filteredValue = value.filter(
				(timestamp) =>
					timestamp + this.configuration.consideredSeconds * 1000 > Date.now(),
			);

			if (filteredValue.length) {
				this.connectionsByIp.set(key, filteredValue);
			} else {
				this.connectionsByIp.delete(key);
			}
		});

		this.bannedIps.forEach((value, key) => {
			if (!this.isBanned(key)) {
				this.bannedIps.delete(key);
			}
		});
	}

	isBanned(ip: string) {
		const bannedAt = this.bannedIps.get(ip) || 0;
		return Date.now() < bannedAt + this.configuration.banTime * 60 * 1000;
	}

	/**
	 * Throttle requests
	 * @private
	 */
	private throttle(ip: string): boolean {
		if (!this.configuration.throttle) {
			return false;
		}

		if (this.isBanned(ip)) return true;

		this.bannedIps.delete(ip);

		// add this connection try to the list of previous connections
		const previousConnections = this.connectionsByIp.get(ip) || [];
		previousConnections.push(Date.now());

		// calculate the previous connections in the last considered time interval
		const previousConnectionsInTheConsideredInterval =
			previousConnections.filter(
				(timestamp) =>
					timestamp + this.configuration.consideredSeconds * 1000 > Date.now(),
			);

		this.connectionsByIp.set(ip, previousConnectionsInTheConsideredInterval);

		if (
			previousConnectionsInTheConsideredInterval.length >
			this.configuration.throttle
		) {
			this.bannedIps.set(ip, Date.now());
			return true;
		}

		return false;
	}

	/**
	 * The client IP as the proxy chain reports it.
	 *
	 * `x-forwarded-for` is a list (`client, proxy1, proxy2`): only the first entry is the
	 * client. Keeping the whole string as the key splits the same client across buckets as
	 * soon as a proxy chain changes shape, and hiding it behind an extra hop is enough to
	 * dodge the limit.
	 *
	 * Returns `""` only when the request carries no proxy header at all. A header that is
	 * present but has no client in its first hop (`", 198.51.100.4"`) was mangled or forged:
	 * it maps to a shared fallback bucket instead, so the connection is still throttled and
	 * cannot pick a bucket of its own per request.
	 */
	private ipFromHeaders(request: Request): string {
		const realIp = request.headers.get("x-real-ip")?.trim();
		if (realIp) {
			return realIp;
		}

		const forwardedFor = request.headers.get("x-forwarded-for");
		if (forwardedFor === null) {
			return "";
		}

		const firstHop = forwardedFor.split(",")[0].trim();
		return firstHop || MALFORMED_FORWARDED_FOR;
	}

	/**
	 * onConnect hook
	 * @param data
	 */
	onConnect(data: onConnectPayload): Promise<any> {
		const { request } = data;

		// A web standard Request has no socket, so the client address is whatever the proxy
		// in front of us put in the headers, unless `getIp` resolves it another way.
		const ip = (
			this.configuration.getIp?.(data) ?? this.ipFromHeaders(request)
		).trim();

		// No IP means the connections cannot be told apart. Bucketing all of them under ""
		// made `throttle + 1` unrelated clients ban each other for the whole banTime — on
		// local dev, direct internal clients, or any proxy that does not inject the header.
		// Skip what we cannot attribute instead of banning everyone at once.
		// Only an empty address skips the throttle: that is the "cannot attribute" case below.
		// A present-but-unusable header resolves to a shared bucket, not to "".
		if (!ip) {
			return Promise.resolve();
		}

		// throttle the connection
		return this.throttle(ip) ? Promise.reject() : Promise.resolve();
	}
}
