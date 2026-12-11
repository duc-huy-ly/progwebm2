import { createClient } from 'redis';

const redisClient = createClient({
    url: process.env.REDIS_URL,
    disableOfflineQueue: true,
    commandOptions: {   
        timeout: 1000,
        rejectInFlight: true,
    }
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));
redisClient.on('connect', () => console.log('Redis Client Connected'));
export default redisClient;