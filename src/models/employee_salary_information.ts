import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_information, employee_informationId } from './employee_information';
import type { user, userId } from './user';

export interface employee_salary_informationAttributes {
  id: string;
  emp_id?: string;
  payment_cycle?: string;
  basic_salary?: number;
  probation_period?: string;
  hra?: number;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type employee_salary_informationPk = 'id';
export type employee_salary_informationId =
  employee_salary_information[employee_salary_informationPk];
export type employee_salary_informationOptionalAttributes =
  | 'emp_id'
  | 'payment_cycle'
  | 'basic_salary'
  | 'probation_period'
  | 'hra'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type employee_salary_informationCreationAttributes = Optional<
  employee_salary_informationAttributes,
  employee_salary_informationOptionalAttributes
>;

export class employee_salary_information
  extends Model<
    employee_salary_informationAttributes,
    employee_salary_informationCreationAttributes
  >
  implements employee_salary_informationAttributes
{
  id!: string;
  emp_id?: string;
  payment_cycle?: string;
  basic_salary?: number;
  probation_period?: string;
  hra?: number;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // employee_salary_information belongsTo employee_information via emp_id
  emp!: employee_information;
  getEmp!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setEmp!: Sequelize.BelongsToSetAssociationMixin<employee_information, employee_informationId>;
  createEmp!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // employee_salary_information belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_salary_information belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_salary_information belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;

  static initModel(sequelize: Sequelize.Sequelize): typeof employee_salary_information {
    return employee_salary_information.init(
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
        payment_cycle: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        basic_salary: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        probation_period: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        hra: {
          type: DataTypes.INTEGER,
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
        tableName: 'employee_salary_information',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'employee_salary_information_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
