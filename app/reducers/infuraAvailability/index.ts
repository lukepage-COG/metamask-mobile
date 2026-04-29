export interface InfuraAvailabilityState {
  isBlocked: boolean;
}

interface InfuraAvailabilityAction {
  type: string;
}

const initialState: InfuraAvailabilityState = {
  isBlocked: false,
};

export const INFURA_AVAILABILITY_BLOCKED = 'INFURA_AVAILABILITY_BLOCKED' as const;
export const INFURA_AVAILABILITY_NOT_BLOCKED =
  'INFURA_AVAILABILITY_NOT_BLOCKED' as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getInfuraBlockedSelector = (state: any) =>
  state.infuraAvailability?.isBlocked;

const infuraAvailabilityReducer = (state: InfuraAvailabilityState = initialState, action: InfuraAvailabilityAction): InfuraAvailabilityState => {
  switch (action.type) {
    case INFURA_AVAILABILITY_BLOCKED:
      return {
        ...state,
        isBlocked: true,
      };
    case INFURA_AVAILABILITY_NOT_BLOCKED:
      return {
        ...state,
        isBlocked: false,
      };
    default:
      return state;
  }
};
export default infuraAvailabilityReducer;
