import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';

export interface master_task_statusAttributes {
  id: number;
  name: string;
  description?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type master_task_statusPk = 'id';
export type master_task_statusId = master_task_status[master_task_statusPk];
export type master_task_statusOptionalAttributes =
  | 'description'
  | 'is_active'
  | 'created_at'
  | 'updated_at';
export type master_task_statusCreationAttributes = Optional<
  master_task_statusAttributes,
  master_task_statusOptionalAttributes
>;

export class master_task_status
  extends Model<master_task_statusAttributes, master_task_statusCreationAttributes>
  implements master_task_statusAttributes
{
  id!: number;
  name!: string;
  description?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;

  static initModel(sequelize: Sequelize.Sequelize): typeof master_task_status {
    return master_task_status.init(
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        description: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: true,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'master_task_statuses',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'master_task_statuses_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
