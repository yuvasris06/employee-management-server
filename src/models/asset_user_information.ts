import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { assets_information, assets_informationId } from './assets_information';
import type { employee_information, employee_informationId } from './employee_information';
import type { user, userId } from './user';

export interface asset_user_informationAttributes {
  id: string;
  asset_id?: string;
  assigned_to?: string;
  assigned_by?: string;
  maintained_by?: string;
  assigned_from?: string;
  assigned_until?: string;
  remarks?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type asset_user_informationPk = 'id';
export type asset_user_informationId = asset_user_information[asset_user_informationPk];
export type asset_user_informationOptionalAttributes =
  | 'asset_id'
  | 'assigned_to'
  | 'assigned_by'
  | 'maintained_by'
  | 'assigned_from'
  | 'assigned_until'
  | 'remarks'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type asset_user_informationCreationAttributes = Optional<
  asset_user_informationAttributes,
  asset_user_informationOptionalAttributes
>;

export class asset_user_information
  extends Model<asset_user_informationAttributes, asset_user_informationCreationAttributes>
  implements asset_user_informationAttributes
{
  id!: string;
  asset_id?: string;
  assigned_to?: string;
  assigned_by?: string;
  maintained_by?: string;
  assigned_from?: string;
  assigned_until?: string;
  remarks?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // asset_user_information belongsTo assets_information via asset_id
  asset!: assets_information;
  getAsset!: Sequelize.BelongsToGetAssociationMixin<assets_information>;
  setAsset!: Sequelize.BelongsToSetAssociationMixin<assets_information, assets_informationId>;
  createAsset!: Sequelize.BelongsToCreateAssociationMixin<assets_information>;
  // asset_user_information belongsTo employee_information via assigned_to
  assigned_to_employee_information!: employee_information;
  getAssigned_to_employee_information!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setAssigned_to_employee_information!: Sequelize.BelongsToSetAssociationMixin<
    employee_information,
    employee_informationId
  >;
  createAssigned_to_employee_information!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // asset_user_information belongsTo employee_information via maintained_by
  maintained_by_employee_information!: employee_information;
  getMaintained_by_employee_information!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setMaintained_by_employee_information!: Sequelize.BelongsToSetAssociationMixin<
    employee_information,
    employee_informationId
  >;
  createMaintained_by_employee_information!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // asset_user_information belongsTo user via assigned_by
  assigned_by_user!: user;
  getAssigned_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setAssigned_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createAssigned_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // asset_user_information belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // asset_user_information belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // asset_user_information belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;

  static initModel(sequelize: Sequelize.Sequelize): typeof asset_user_information {
    return asset_user_information.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        asset_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'assets_informations',
            key: 'id',
          },
        },
        assigned_to: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
        },
        assigned_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        maintained_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
        },
        assigned_from: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        assigned_until: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        remarks: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: true,
        },
        is_deleted: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        created_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        updated_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        deleted_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        deleted_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'asset_user_informations',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'asset_user_informations_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
