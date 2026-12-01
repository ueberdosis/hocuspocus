import test from 'ava'
import type { onConnectPayload } from '@hocuspocus/server'
import { Throttle } from '@hocuspocus/extension-throttle'

const getPayloadWithoutIp = () => {
  return {
    request: {
      headers: new Headers(),
    },
  } as unknown as onConnectPayload
}

const getPayloadWithForwardedFor = (value: string) => {
  return {
    request: {
      headers: new Headers({
        'x-forwarded-for': value,
      }),
    },
  } as unknown as onConnectPayload
}

const getPayloadWithRealIp = (ip: string) => {
  return {
    request: {
      headers: new Headers({
        'x-real-ip': ip,
      }),
    },
  } as unknown as onConnectPayload
}

test('does not throttle or ban when no proxy IP headers are present', async t => {
  const throttle = new Throttle({ throttle: 2, banTime: 5 })
  t.teardown(() => throttle.onDestroy())

  await throttle.onConnect(getPayloadWithoutIp())
  await throttle.onConnect(getPayloadWithoutIp())
  await throttle.onConnect(getPayloadWithoutIp())

  t.false(throttle.connectionsByIp.has(''))
  t.false(throttle.bannedIps.has(''))
  t.false(throttle.isBanned(''))
})

test('uses the first hop from x-forwarded-for', async t => {
  const throttle = new Throttle({ throttle: 2, banTime: 5 })
  t.teardown(() => throttle.onDestroy())

  const payload = getPayloadWithForwardedFor('203.0.113.10, 10.0.0.1, 192.168.0.1')

  await throttle.onConnect(payload)
  await throttle.onConnect(payload)

  t.is(throttle.connectionsByIp.get('203.0.113.10')!.length, 2)
  t.false(throttle.connectionsByIp.has('10.0.0.1'))
  t.false(throttle.connectionsByIp.has('203.0.113.10, 10.0.0.1, 192.168.0.1'))

  try {
    await throttle.onConnect(payload)
    t.fail()
  } catch {
    t.true(throttle.isBanned('203.0.113.10'))
  }
})

test('getIp callback supplies the client IP', async t => {
  const throttle = new Throttle({
    throttle: 2,
    banTime: 5,
    getIp: () => '198.51.100.7',
  })
  t.teardown(() => throttle.onDestroy())

  const payload = getPayloadWithoutIp()

  await throttle.onConnect(payload)
  await throttle.onConnect(payload)

  t.is(throttle.connectionsByIp.get('198.51.100.7')!.length, 2)

  try {
    await throttle.onConnect(payload)
    t.fail()
  } catch {
    t.true(throttle.isBanned('198.51.100.7'))
  }
})

test('getIp returning empty skips throttling', async t => {
  const throttle = new Throttle({
    throttle: 1,
    banTime: 5,
    getIp: () => '',
  })
  t.teardown(() => throttle.onDestroy())

  await throttle.onConnect(getPayloadWithRealIp('127.0.0.1'))
  await throttle.onConnect(getPayloadWithRealIp('127.0.0.1'))
  await throttle.onConnect(getPayloadWithRealIp('127.0.0.1'))

  t.false(throttle.connectionsByIp.has(''))
  t.false(throttle.connectionsByIp.has('127.0.0.1'))
  t.false(throttle.bannedIps.has(''))
})
