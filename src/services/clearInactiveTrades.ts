import db from "../database/models";
import {GetUserArtifacts} from "../contracts/checkUserArtifacts";

type ClearInactiveTrades = () => void;

const clearInactiveTrades: ClearInactiveTrades = async () => {
    const adverts = await db.Advert.findAll()
    let count: number = 0;

    for (let i: number = 0; i < adverts.length; i++) {
        if (adverts[i].dataValues.idSellAsset === 9 || adverts[i].dataValues.idSellAsset === 1) {
            const address = await db.Person.findAll({
                where: {
                    id: adverts[i].dataValues.idPerson,
                },
            });
            const snakeOwns = await GetUserArtifacts(address[0].dataValues.publicAddress, adverts[i].dataValues.idSellAsset);
            console.log(snakeOwns, "snakeOwns");
            console.log(adverts[0].dataValues.nft_id, "nft_id in db");
            console.log(adverts[i].dataValues.id, "advert id");
            let matches = 0;
            for (let j: number = 0; j < snakeOwns.length; j++) {
                if (snakeOwns[j] == adverts[i].dataValues.nft_id) ++matches;
            }
           if (matches !== 1) {
                count+=1;
                db.Advert.destroy({
                    where: {
                        id: adverts[i].dataValues.id
                    }
                });
            }
            console.log(matches, "matches")
            matches = 0;
        }

    }
    console.log("OVERALL DELETED", count)

    return;
}

export default clearInactiveTrades;