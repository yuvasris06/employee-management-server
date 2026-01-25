import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_information, employee_informationId } from './employee_information';
import type { org_unit, org_unitId } from './org_unit';
import type { user, userId } from './user';
import type { workspace, workspaceId } from './workspace';

export interface org_unit_employeeAttributes {
  id: string;
  workspace_id: string;
  org_unit_id: string;
  employee_id: string;
  is_primary?: boolean;
  effective_from?: string;
  effective_to?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type org_unit_employeePk = 'id';
export type org_unit_employeeId = org_unit_employee[org_unit_employeePk];
export type org_unit_employeeOptionalAttributes =
  | 'is_primary'
  | 'effective_from'
  | 'effective_to'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type org_unit_employeeCreationAttributes = Optional<
  org_unit_employeeAttributes,
  org_unit_employeeOptionalAttributes
>;

export class org_unit_employee
  extends Model<org_unit_employeeAttributes, org_unit_employeeCreationAttributes>
  implements org_unit_employeeAttributes
{
  id!: string;
  workspace_id!: string;
  org_unit_id!: string;
  employee_id!: string;
  is_primary?: boolean;
  effective_from?: string;
  effective_to?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // org_unit_employee belongsTo employee_information via employee_id
  employee!: employee_information;
  getEmployee!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setEmployee!: Sequelize.BelongsToSetAssociationMixin<
    employee_information,
    employee_informationId
  >;
  createEmployee!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // org_unit_employee belongsTo org_unit via org_unit_id
  org_unit!: org_unit;
  getOrg_unit!: Sequelize.BelongsToGetAssociationMixin<org_unit>;
  setOrg_unit!: Sequelize.BelongsToSetAssociationMixin<org_unit, org_unitId>;
  createOrg_unit!: Sequelize.BelongsToCreateAssociationMixin<org_unit>;
  // org_unit_employee belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // org_unit_employee belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // org_unit_employee belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // org_unit_employee belongsTo workspace via workspace_id
  workspace!: workspace;
  getWorkspace!: Sequelize.BelongsToGetAssociationMixin<workspace>;
  setWorkspace!: Sequelize.BelongsToSetAssociationMixin<workspace, workspaceId>;
  createWorkspace!: Sequelize.BelongsToCreateAssociationMixin<workspace>;

  static initModel(sequelize: Sequelize.Sequelize): typeof org_unit_employee {
    return org_unit_employee.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        workspace_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'workspaces',
            key: 'id',
          },
        },
        org_unit_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'org_units',
            key: 'id',
          },
        },
        employee_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
        },
        is_primary: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        effective_from: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          defaultValue: Sequelize.Sequelize.literal('CURRENT_DATE'),
        },
        effective_to: {
          type: DataTypes.DATEONLY,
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
        tableName: 'org_unit_employees',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'org_unit_employees_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
