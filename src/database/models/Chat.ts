import DataType from 'sequelize';

import { Model } from '../types/model.model';

export default (sequelize: Model) => {
	const Chat = sequelize.define('Chat', {
		id: { type: DataType.INTEGER, unique: true, primaryKey: true, autoIncrement: true, allowNull: false, field: 'id' },
        idAdvert: { type: DataType.INTEGER, field: 'id_advert' },
        idOwnerAdvert: { type: DataType.INTEGER, field: 'id_owner_advert' },
        idParticipant: { type: DataType.INTEGER, field: 'id_participant' },
	},{
		tableName: 'chat',
		timestamps: false,
	})
    Chat.associate = function(models: any) {
		Chat.belongsTo(models.Advert, {foreignKey: 'idAdvert', as: 'advert'})
		Chat.belongsTo(models.Person, {foreignKey: 'idOwnerAdvert', as: 'owner'})
		Chat.belongsTo(models.Person, {foreignKey: 'idParticipant', as: 'participant'})
	  };

	return Chat
}
