import BN from 'bnjs4';
import { renderFromWei, weiToFiat, toWei, conversionUtil } from '../number';
import { strings } from '../../../locales/i18n';
import TransactionTypes from '../../core/TransactionTypes';
import { estimateGas } from '../transaction-controller';
import { hexToBN } from '@metamask/controller-utils';

export const ETH = 'ETH';
export const GWEI = 'GWEI';
export const WEI = 'WEI';

export function apiEstimateModifiedToWEI(estimate: number): BN {
  return toWei(estimate, 'gwei');
}

export function convertApiValueToGWEI(val: number | string): string {
  return parseInt(String(val), 10).toString();
}

export function getWeiGasFee(estimate: number, gasLimit = 21000): BN {
  const apiEstimate = apiEstimateModifiedToWEI(estimate);
  const gasFee = apiEstimate.mul(new BN(gasLimit, 10));
  return gasFee;
}

export function getEthGasFee(estimate: number, gasLimit = 21000): string {
  return renderFromWei(getWeiGasFee(estimate, gasLimit));
}

export function getFiatGasFee(
  estimate: number,
  conversionRate: number,
  currentCurrency: string,
  gasLimit = 21000,
): string {
  return weiToFiat(getWeiGasFee(estimate, gasLimit), conversionRate, currentCurrency);
}

export function getRenderableGasRange(
  gasPriceInsight: number,
  conversionRate: number,
  currentCurrency: string,
  gasLimit = 21000,
): string[] {
  return [getEthGasFee(gasPriceInsight, gasLimit), getFiatGasFee(gasPriceInsight, conversionRate, currentCurrency, gasLimit)];
}

export function getRenderableEthGasFee(
  value: string,
  gasLimit = 21000,
  decimalPlaces = 4,
): string {
  const gasFee = hexToBN(value).mul(new BN(gasLimit));
  const renderableGasFee = renderFromWei(gasFee);
  const [intPart, decPart] = renderableGasFee.split('.');
  if (!decPart) return renderableGasFee;
  return `${intPart}.${decPart.slice(0, decimalPlaces)}`;
}

export function getRenderableFiatGasFee(
  value: string,
  conversionRate: number,
  currentCurrency: string,
  gasLimit = 21000,
): string {
  const gasFee = hexToBN(value).mul(new BN(gasLimit));
  return weiToFiat(gasFee, conversionRate, currentCurrency);
}

interface GasEstimateResult {
  gas: BN;
  gasPrice: string;
}

export async function getBasicGasEstimates(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transaction: any,
): Promise<GasEstimateResult> {
  const gas = await estimateGas(transaction);
  return {
    gas,
    gasPrice: conversionUtil(transaction.gasPrice, {
      fromNumericBase: 'hex',
      toNumericBase: 'dec',
      fromDenomination: 'WEI',
      toDenomination: 'GWEI',
    }),
  };
}

export function parseTransactionEIP1559(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transaction: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  eip1559GasObject: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  opts: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): any {
  const legacyGasData = {
    legacyGasLimit: transaction.gas?.toString(),
    suggestedGasPrice: transaction.gasPrice,
  };

  return {
    ...legacyGasData,
    eip1559: true,
    ...eip1559GasObject,
    ...opts,
  };
}

export function parseTransactionLegacy(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transaction: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  opts: Record<string, any> = {},
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): any {
  const type = opts.type || TransactionTypes.ETHER_TRANSACTION;

  return {
    type,
    legacyGasLimit: transaction.gas?.toString(),
    suggestedGasPrice: conversionUtil(transaction.gasPrice, {
      fromNumericBase: 'hex',
      toNumericBase: 'dec',
      fromDenomination: 'WEI',
      toDenomination: 'GWEI',
    }),
    ...opts,
  };
}
