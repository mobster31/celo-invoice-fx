import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const address = /^0x[0-9a-f]{40}$/i
const positive = /^[1-9]\d*$/
const atomic = /^(0|[1-9]\d*)$/
const endpoint = 'https://api.textilecredit.com/v2/rfq/preview'

export async function planInvoice(invoice, fetchPreview = fetch) {
  const { id, recipient, localToken, fundingToken, localAmount, maxFundingAmount } = invoice
  if (typeof id !== 'string' || !id.trim() ||
      ![recipient, localToken, fundingToken].every(value => typeof value === 'string' && address.test(value)) ||
      localToken.toLowerCase() === fundingToken.toLowerCase() ||
      ![localAmount, maxFundingAmount].every(value => typeof value === 'string' && positive.test(value))) {
    throw new Error('Invalid invoice')
  }
  const response = await fetchPreview(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: AbortSignal.timeout(75000),
    body: JSON.stringify({ chainId: 42220, sellToken: fundingToken, buyToken: localToken, buyAmount: localAmount }),
  })
  if (!response.ok) throw new Error('Textile preview HTTP ' + response.status)
  const { data } = await response.json()
  if (data?.status === 'no_quote') return { id, status: 'unavailable' }
  if (data?.status !== 'preview' ||
      ![data.takerPays, data.buyAmount, data.feeAmount].every(value => typeof value === 'string' && atomic.test(value)) ||
      data.buyAmount !== localAmount || data.takerPays === '0' || BigInt(data.feeAmount) > BigInt(data.takerPays)) {
    throw new Error('Unexpected quote amounts')
  }
  return {
    id, chainId: 42220, recipient, localToken, fundingToken, localAmount,
    estimatedDebit: data.takerPays, estimatedFee: data.feeAmount,
    status: BigInt(data.takerPays) > BigInt(maxFundingAmount) ? 'over-budget' : 'within-budget',
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const invoice = JSON.parse(await readFile(process.argv[2], 'utf8'))
  console.log(JSON.stringify(await planInvoice(invoice), null, 2))
}
