import TransactionTypes from '../../core/TransactionTypes';

const {
  ASSET: { ETH, ERC20, ERC721 },
} = TransactionTypes;

// TODO: Replace with proper types from transaction controller
interface SelectedAsset {
  isETH?: boolean;
  tokenId?: string;
  symbol?: string;
  address?: string;
  [key: string]: unknown;
}

interface TransactionObject {
  data?: string;
  from?: string;
  gas?: string;
  gasPrice?: string;
  to?: string;
  value?: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  selectedAsset?: SelectedAsset;
  [key: string]: unknown;
}

interface SecurityAlertResponse {
  [key: string]: unknown;
}

export function resetTransaction() {
  return {
    type: 'RESET_TRANSACTION' as const,
  };
}

export function newAssetTransaction(selectedAsset: SelectedAsset) {
  return {
    type: 'NEW_ASSET_TRANSACTION' as const,
    selectedAsset,
    assetType: selectedAsset.isETH
      ? ETH
      : selectedAsset.tokenId
      ? ERC721
      : ERC20,
  };
}

export function setRecipient(
  from: string,
  to: string,
  ensRecipient: string,
  transactionToName: string,
  transactionFromName: string,
) {
  return {
    type: 'SET_RECIPIENT' as const,
    from,
    to,
    ensRecipient,
    transactionToName,
    transactionFromName,
  };
}

export function setSelectedAsset(selectedAsset: SelectedAsset) {
  return {
    type: 'SET_SELECTED_ASSET' as const,
    selectedAsset,
    assetType: selectedAsset.isETH
      ? ETH
      : selectedAsset.tokenId
      ? ERC721
      : ERC20,
  };
}

export function prepareTransaction(transaction: TransactionObject) {
  return {
    type: 'PREPARE_TRANSACTION' as const,
    transaction,
  };
}

export function setTransactionSecurityAlertResponse(
  transactionId: string,
  securityAlertResponse: SecurityAlertResponse,
) {
  return {
    type: 'SET_TRANSACTION_SECURITY_ALERT_RESPONSE' as const,
    transactionId,
    securityAlertResponse,
  };
}

export function setTransactionObject(transaction: TransactionObject) {
  return {
    type: 'SET_TRANSACTION_OBJECT' as const,
    transaction,
  };
}

export function setTransactionId(transactionId: string) {
  return {
    type: 'SET_TRANSACTION_ID' as const,
    transactionId,
  };
}

export function setTokensTransaction(asset: SelectedAsset) {
  return {
    type: 'SET_TOKENS_TRANSACTION' as const,
    asset,
  };
}

export function setEtherTransaction(transaction: TransactionObject) {
  return {
    type: 'SET_ETHER_TRANSACTION' as const,
    transaction,
  };
}

export function setNonce(nonce: string) {
  return {
    type: 'SET_NONCE' as const,
    nonce,
  };
}

export function setProposedNonce(proposedNonce: string) {
  return {
    type: 'SET_PROPOSED_NONCE' as const,
    proposedNonce,
  };
}

export function setMaxValueMode(maxValueMode: boolean) {
  return {
    type: 'SET_MAX_VALUE_MODE' as const,
    maxValueMode,
  };
}

export function setTransactionValue(value: string) {
  return {
    type: 'SET_TRANSACTION_VALUE' as const,
    value,
  };
}
