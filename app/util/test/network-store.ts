import axios from 'axios';
import { getFixturesServerPortInApp } from './utils';

const FETCH_TIMEOUT = 40000;

// Configure Axios with CORS headers
axios.defaults.headers.common['Access-Control-Allow-Origin'] = '*';
axios.defaults.headers.common['Access-Control-Allow-Methods'] =
  'GET, POST, PUT, DELETE';
axios.defaults.headers.common['Access-Control-Allow-Headers'] =
  'Origin, X-Requested-With, Content-Type, Accept';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fetchWithTimeout = (url: string): Promise<any> =>
  new Promise((resolve, reject) => {
    axios
      .get(url)
      .then((response) => resolve(response))
      .catch((error) => reject(error));
    setTimeout(() => {
      reject(new Error('Request timeout'));
    }, FETCH_TIMEOUT);
  });

const FIXTURE_SERVER_HOST = 'localhost';
const BROWSERSTACK_LOCALHOST = 'bs-local.com';
const FIXTURE_SERVER_URL = `http://${FIXTURE_SERVER_HOST}:${getFixturesServerPortInApp()}/state.json`;

class ReadOnlyNetworkStore {
  private _initialized: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _state: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _asyncState: Record<string, any> | undefined;

  constructor() {
    this._initialized = false;
    this._state = undefined;
    this._asyncState = undefined;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getState(): Promise<any> {
    await this._initIfRequired();
    return this._state;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async setState(state: any): Promise<void> {
    if (!state) {
      throw new Error('MetaMask - updated state is missing');
    }
    await this._initIfRequired();
    this._state = state;
  }

  async getString(key: string): Promise<string | null> {
    await this._initIfRequired();
    const value = this._asyncState?.[key];
    return value !== undefined ? value : null;
  }

  async set(key: string, value: unknown): Promise<void> {
    await this._initIfRequired();
    if (this._asyncState) {
      this._asyncState[key] = value;
    }
  }

  async delete(key: string): Promise<void> {
    await this._initIfRequired();
    if (this._asyncState) {
      delete this._asyncState[key];
    }
  }

  async clearAll(): Promise<void> {
    await this._initIfRequired();
    this._asyncState = undefined;
  }

  private async _initIfRequired(): Promise<void> {
    if (!this._initialized) {
      await this._init();
    }
  }

  private async _init(): Promise<void> {
    const urls = [
      FIXTURE_SERVER_URL,
      FIXTURE_SERVER_URL.replace(FIXTURE_SERVER_HOST, BROWSERSTACK_LOCALHOST)
    ];

    try {
      for (const url of urls) {
        try {
          const response = await fetchWithTimeout(url);
          if (response.status === 200) {
            this._state = response.data?.state;
            this._asyncState = response.data?.asyncState;
            return;
          }
        } catch (error) {
          // eslint-disable-next-line no-console
          console.debug(`Error loading network state from ${url}: '${error}'`);
        }
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.debug(`Error loading network state: '${error}'`);
    } finally {
      this._initialized = true;
    }
  }
}

export default new ReadOnlyNetworkStore();
