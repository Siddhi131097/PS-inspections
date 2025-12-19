import { ApolloClient, ApolloLink, HttpLink, InMemoryCache, split } from '@apollo/client';
import { WebSocketLink } from '@apollo/client/link/ws';
import { getMainDefinition } from '@apollo/client/utilities';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setContext } from '@apollo/client/link/context';
import { persistCache } from 'apollo-cache-persist';

const httpUrl = 'https://graphql.psenergy.au/graphql';
const wsUrl = 'wss://graphql.psenergy.au/graphql';

const getAuthToken = async () => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    return token || '';
  } catch (error) {
    console.log('%c Line:14 🍓 error', 'color:#42b983', error);
    return '';
  }
};

const authLink = setContext(async (_, { headers }) => {
  const token = await getAuthToken();
  return {
    headers: {
      ...headers,
      Authorization: token ?? '',
    },
  };
});

const httpLink = ApolloLink.from([
  new ApolloLink((operation, forward) => {
    return forward(operation);
  }),
  new HttpLink({ uri: httpUrl }),
]);

const authHttpLink = authLink.concat(httpLink);

const wsLink = new WebSocketLink({
  uri: wsUrl,
  options: {
    reconnect: true,
    connectionParams: async () => {
      const token = await getAuthToken();
      return {
        Authorization: token ?? '',
      };
    },
  },
});

const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query);
    return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
  },
  wsLink,
  authHttpLink,
);

const cache = new InMemoryCache({
  // Add cache eviction policies to prevent unlimited growth
  typePolicies: {
    Query: {
      fields: {
        // Limit cache size for large lists
        alljobss: {
          merge(existing = [], incoming) {
            // Keep only the most recent data to limit cache size
            return incoming;
          },
        },
        alljobScheduless: {
          merge(existing = [], incoming) {
            return incoming;
          },
        },
      },
    },
  },
});

// Initialize cache persistence with error handling and size limits
let cachePersistor = null;
(async () => {
  try {
    cachePersistor = await persistCache({
      cache,
      storage: AsyncStorage,
      maxSize: 5 * 1024 * 1024, // 5MB limit (default is 1MB)
      debounce: 1000, // Debounce writes to reduce I/O
      trigger: 'write', // Only persist on writes, not reads
    });
  } catch (error) {
    // Handle cache persistence errors gracefully
    if (error.message?.includes('SQLITE_FULL') || error.message?.includes('disk is full')) {
      console.warn('Apollo cache persistence failed: disk full. Clearing cache and retrying.');
      try {
        // Clear the cache completely
        await cache.reset();
        await AsyncStorage.removeItem('apollo-cache-persist');
        // Retry with a smaller maxSize
        cachePersistor = await persistCache({
    cache,
    storage: AsyncStorage,
          maxSize: 2 * 1024 * 1024, // Retry with 2MB limit
          debounce: 1000,
          trigger: 'write',
        });
      } catch (retryError) {
        console.warn('Apollo cache persistence disabled due to storage issues. App will continue to work with WatermelonDB for offline storage.');
        // Continue without cache persistence - WatermelonDB handles offline storage
        cachePersistor = null;
      }
    } else {
      console.warn('Apollo cache persistence error:', error);
      // Continue without cache persistence
      cachePersistor = null;
    }
  }
})();

const Client = new ApolloClient({
  link: splitLink,
  cache,
  defaultOptions: {
    query: {
      fetchPolicy: 'cache-first', // Fetch from cache first if available
      errorPolicy: 'all',
    },
    watchQuery: {
      fetchPolicy: 'cache-and-network', // Update cache after network fetch
      errorPolicy: 'all',
    },
  },
});

/**
 * Utility function to clear Apollo cache when storage is full
 * This can be called manually or automatically when cache errors occur
 */
export const clearApolloCache = async () => {
  try {
    // Clear in-memory cache
    await cache.reset();
    // Clear persisted cache from AsyncStorage
    await AsyncStorage.removeItem('apollo-cache-persist');
    return true;
  } catch (error) {
    console.error('Error clearing Apollo cache:', error);
    return false;
  }
};

export default Client;
