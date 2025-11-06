import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_information, employee_informationId } from './employee_information';
import type { user, userId } from './user';

export interface employee_bank_detailAttributes {
  id: string;
  emp_id?: string;
  bank_name?: string;
  branch_name?: string;
  account_no?: string;
  ifsc_code?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type employee_bank_detailPk = 'id';
export type employee_bank_detailId = employee_bank_detail[employee_bank_detailPk];
export type employee_bank_detailOptionalAttributes =
  | 'emp_id'
  | 'bank_name'
  | 'branch_name'
  | 'account_no'
  | 'ifsc_code'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type employee_bank_detailCreationAttributes = Optional<
  employee_bank_detailAttributes,
  employee_bank_detailOptionalAttributes
>;

export class employee_bank_detail
  extends Model<employee_bank_detailAttributes, employee_bank_detailCreationAttributes>
  implements employee_bank_detailAttributes
{
  id!: string;
  emp_id?: string;
  bank_name?: string;
  branch_name?: string;
  account_no?: string;
  ifsc_code?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // employee_bank_detail belongsTo employee_information via emp_id
  emp!: employee_information;
  getEmp!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setEmp!: Sequelize.BelongsToSetAssociationMixin<employee_information, employee_informationId>;
  createEmp!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // employee_bank_detail belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_bank_detail belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_bank_detail belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;

  static initModel(sequelize: Sequelize.Sequelize): typeof employee_bank_detail {
    return employee_bank_detail.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        emp_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
        },
        bank_name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        branch_name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        account_no: {
          type: DataTypes.STRING(30),
          allowNull: true,
          unique: 'employee_bank_details_account_no_key',
        },
        ifsc_code: {
          type: DataTypes.STRING(30),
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
        tableName: 'employee_bank_details',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'employee_bank_details_account_no_key',
            unique: true,
            fields: [{ name: 'account_no' }],
          },
          {
            name: 'employee_bank_details_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
