
import type { User } from '../types';
import { Role } from '../types';

export const MOCK_USERS: Record<string, User> = {
    'admin@secure.corp': {
        username: 'admin@secure.corp',
        role: Role.Admin,
    },
    'analyst@secure.corp': {
        username: 'analyst@secure.corp',
        role: Role.Analyst,
    },
    'observer@secure.corp': {
        username: 'observer@secure.corp',
        role: Role.Observer,
    }
};

const MOCK_PASSWORD = 'password';

export const login = (username: string, pass: string): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = MOCK_USERS[username.toLowerCase()];
            if (user && pass === MOCK_PASSWORD) {
                resolve(user);
            } else {
                reject(new Error('Invalid username or password.'));
            }
        }, 500); // Simulate network delay
    });
};
