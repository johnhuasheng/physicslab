import { SimHost, type Msg } from './host'
const h = new SimHost(); let chain: Promise<void> = Promise.resolve()
// 显卡计算需要等待，因此消息逐条排队，保证世界不会在一步中途被修改
self.onmessage = (e: MessageEvent<Msg>) => {
  chain = chain.then(async () => {
    try {
      const s = await h.handleAsync(e.data)
      if (s) (self as any).postMessage(s, [s.poses.buffer, ...(s.contacts ? [s.contacts.buffer] : []), ...(s.fluid ? [s.fluid.p.buffer, s.fluid.k.buffer] : [])])
    } catch (err) { (self as any).postMessage({ error: (err as Error).message, stack: (err as Error).stack }) }
  })
}
