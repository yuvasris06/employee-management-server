import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_information, employee_informationId } from './employee_information';
import type { user, userId } from './user';
import type { workspace, workspaceId } from './workspace';

export interface employee_reportingAttributes {
  id: string;
  workspace_id: string;
  employee_id: string;
  manager_id?: string;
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

export type employee_reportingPk = 'id';
export type employee_reportingId = employee_reporting[employee_reportingPk];
export type employee_reportingOptionalAttributes =
  | 'manager_id'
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
export type employee_reportingCreationAttributes = Optional<
  employee_reportingAttributes,
  employee_reportingOptionalAttributes
>;

export class employee_reporting
  extends Model<employee_reportingAttributes, employee_reportingCreationAttributes>
  implements employee_reportingAttributes
{
  id!: string;
  workspace_id!: string;
  employee_id!: string;
  manager_id?: string;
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

  // employee_reporting belongsTo employee_information via employee_id
  employee!: employee_information;
  getEmployee!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setEmployee!: Sequelize.BelongsToSetAssociationMixin<
    employee_information,
    employee_informationId
  >;
  createEmployee!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // employee_reporting belongsTo employee_information via manager_id
  manager!: employee_information;
  getManager!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setManager!: Sequelize.BelongsToSetAssociationMixin<employee_information, employee_informationId>;
  createManager!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // employee_reporting belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_reporting belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_reporting belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_reporting belongsTo workspace via workspace_id
  workspace!: workspace;
  getWorkspace!: Sequelize.BelongsToGetAssociationMixin<workspace>;
  setWorkspace!: Sequelize.BelongsToSetAssociationMixin<workspace, workspaceId>;
  createWorkspace!: Sequelize.BelongsToCreateAssociationMixin<workspace>;

  static initModel(sequelize: Sequelize.Sequelize): typeof employee_reporting {
    return employee_reporting.init(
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
        employee_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
        },
        manager_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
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
        tableName: 'employee_reporting',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'employee_reporting_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
