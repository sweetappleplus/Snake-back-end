import DataType from 'sequelize';

import { Model } from '../types/model.model';

export default (sequelize: Model) => {
	const Status = sequelize.define('Status', {
		id: { type: DataType.INTEGER, unique: true, primaryKey: true, autoIncrement: true, allowNull: false, field: 'id' },
        name: { type: DataType.STRING, field: 'name' },
	},{
		tableName: 'status',
		timestamps: false,
	})

	return Status
}
