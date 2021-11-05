import DataType from 'sequelize';

import { Model } from '../types/model.model';

export default (sequelize: Model) => {
	const Message = sequelize.define('Message', {
		id: { type: DataType.INTEGER, unique: true, primaryKey: true, autoIncrement: true, allowNull: false, field: 'id' },
        idSender: { type: DataType.INTEGER, field: 'id_sender' },
        text: { type: DataType.STRING, field: 'text' },
        time: { type: DataType.DATE, field: 'time' },
		idChat: { type: DataType.INTEGER, field: 'id_chat' },
	},{
		tableName: 'message',
		timestamps: false,
	})
    Message.associate = function(models: any) {
		Message.belongsTo(models.Person, {foreignKey: 'idSender', as: 'sender'})
		// Message.belongsTo(models.Chat, {foreignKey: 'idChat', as: 'chat'})
	  };

	return Message
}
