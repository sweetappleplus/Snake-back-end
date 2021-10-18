import jwt from 'jsonwebtoken';

import { config } from '../config';

export const decode = (tok: string) => {
    try {
        const token = jwt.verify(tok, config.secret);
        return token;
    } catch(err) {
        console.log('invalid token');
        return false;
    }
}

