import db from "../database/models";
import { decode } from './getToken';

export const isCheckUser = async (tk: string, id: number) => {
    const token: any = decode(tk)
    const user = await db.Person.findByPk(id);
    const isUser = user?.dataValues?.publicAddress?.toLowerCase() === token?.payload?.publicAddress.toLowerCase()
        ? true
        : false
    return isUser
} 