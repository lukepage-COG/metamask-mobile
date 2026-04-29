import { createSelector } from 'reselect';
import { selectChainId } from '../../selectors/networkController';
import {
  selectAllNftContracts,
  selectAllNfts,
} from '../../selectors/nftController';
import { selectSelectedInternalAccountAddress } from '../../selectors/accountsController';
import { compareTokenIds } from '../../util/tokens';
import { createDeepEqualSelector } from '../../selectors/util';

// TODO: Replace with proper RootState type once all reducers are typed
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const favoritesSelector = (state: any) => state.collectibles.favorites;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const isNftFetchingProgressSelector = (state: any) =>
  state.collectibles.isNftFetchingProgress;

export const collectibleContractsSelector = createSelector(
  selectSelectedInternalAccountAddress,
  selectChainId,
  selectAllNftContracts,
  (address: string, chainId: string, allNftContracts: Record<string, Record<string, unknown[]>>) =>
    allNftContracts[address]?.[chainId] || [],
);

export const multichainCollectibleContractsSelector = createSelector(
  selectSelectedInternalAccountAddress,
  selectAllNftContracts,
  (address: string, allNftContracts: Record<string, Record<string, unknown[]>>) => allNftContracts[address] || {},
);

export const collectiblesSelector = createDeepEqualSelector(
  selectSelectedInternalAccountAddress,
  selectChainId,
  selectAllNfts,
  (address: string, chainId: string, allNfts: Record<string, Record<string, unknown[]>>) => allNfts[address]?.[chainId] || [],
);

export const multichainCollectiblesSelector = createDeepEqualSelector(
  selectSelectedInternalAccountAddress,
  selectAllNfts,
  (address: string, allNfts: Record<string, Record<string, unknown[]>>) => allNfts[address] || {},
);

export const favoritesCollectiblesSelector = createSelector(
  selectSelectedInternalAccountAddress,
  selectChainId,
  favoritesSelector,
  (address: string, chainId: string, favorites: Record<string, Record<string, FavoriteCollectible[]>>) => favorites[address]?.[chainId] || [],
);

interface FavoriteCollectible {
  tokenId: string;
  address: string;
}

export const isCollectibleInFavoritesSelector = createSelector(
  favoritesCollectiblesSelector,
  (_state: unknown, collectible: FavoriteCollectible) => collectible,
  (favoriteCollectibles: FavoriteCollectible[], collectible: FavoriteCollectible) =>
    Boolean(
      favoriteCollectibles.find(
        ({ tokenId, address }: FavoriteCollectible) =>
          // TO DO: Remove after moving favorites to controllers.
          compareTokenIds(tokenId, collectible.tokenId) &&
          address === collectible.address,
      ),
    ),
);

const getFavoritesCollectibles = (
  favoriteCollectibles: Record<string, Record<string, FavoriteCollectible[]>>,
  selectedAddress: string,
  chainId: string,
): FavoriteCollectible[] => favoriteCollectibles[selectedAddress]?.[chainId] || [];

export const ADD_FAVORITE_COLLECTIBLE = 'ADD_FAVORITE_COLLECTIBLE' as const;
export const REMOVE_FAVORITE_COLLECTIBLE = 'REMOVE_FAVORITE_COLLECTIBLE' as const;
export const SHOW_NFT_FETCHING_LOADER = 'SHOW_NFT_FETCHING_LOADER' as const;
export const HIDE_NFT_FETCHING_LOADER = 'HIDE_NFT_FETCHING_LOADER' as const;

export interface CollectiblesState {
  favorites: Record<string, Record<string, FavoriteCollectible[]>>;
  isNftFetchingProgress: boolean;
}

// TODO: Define a proper union type for collectible actions
interface CollectibleAction {
  type: string;
  selectedAddress?: string;
  chainId?: string;
  collectible?: FavoriteCollectible;
}

const initialState: CollectiblesState = {
  favorites: {},
  isNftFetchingProgress: false,
};

const collectiblesFavoritesReducer = (state: CollectiblesState = initialState, action: CollectibleAction): CollectiblesState => {
  switch (action.type) {
    case ADD_FAVORITE_COLLECTIBLE: {
      const { selectedAddress, chainId, collectible } = action;
      const collectibles = getFavoritesCollectibles(
        state.favorites,
        selectedAddress!,
        chainId!,
      );
      collectibles.push({
        tokenId: collectible!.tokenId,
        address: collectible!.address,
      });
      const selectedAddressCollectibles =
        state.favorites[selectedAddress!] || [];
      return {
        ...state,
        favorites: {
          ...state.favorites,
          [selectedAddress!]: {
            ...selectedAddressCollectibles,
            [chainId!]: collectibles.slice(),
          },
        },
      };
    }
    case REMOVE_FAVORITE_COLLECTIBLE: {
      const { selectedAddress, chainId, collectible } = action;
      const collectibles = getFavoritesCollectibles(
        state.favorites,
        selectedAddress!,
        chainId!,
      );
      const indexToRemove = collectibles.findIndex(
        ({ tokenId, address }: FavoriteCollectible) =>
          // TO DO: Remove after moving favorites to controllers.
          compareTokenIds(tokenId, collectible!.tokenId) &&
          address === collectible!.address,
      );
      collectibles.splice(indexToRemove, 1);
      const selectedAddressCollectibles =
        state.favorites[selectedAddress!] || [];
      return {
        ...state,
        favorites: {
          ...state.favorites,
          [selectedAddress!]: {
            ...selectedAddressCollectibles,
            [chainId!]: collectibles.slice(),
          },
        },
      };
    }
    case SHOW_NFT_FETCHING_LOADER: {
      return {
        ...state,
        isNftFetchingProgress: true,
      };
    }
    case HIDE_NFT_FETCHING_LOADER: {
      return {
        ...state,
        isNftFetchingProgress: false,
      };
    }
    default: {
      return state;
    }
  }
};

export const showNftFetchingLoadingIndicator = () => ({
  type: SHOW_NFT_FETCHING_LOADER,
});

export const hideNftFetchingLoadingIndicator = () => ({
  type: HIDE_NFT_FETCHING_LOADER,
});

export default collectiblesFavoritesReducer;
