import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { user, userId } from './user';
import type { workspace, workspaceId } from './workspace';

export interface projectAttributes {
  id: string;
  workspace_id: string;
  project_name: string;
  client_name?: string;
  project_value?: number;
  price_type?: string;
  start_date?: string;
  end_date?: string;
  deadline?: string;
  status: string;
  priority: string;
  description?: string;
  completion?: number;
  team_head_ids?: object;
  team_member_ids?: object;
  project_manager_ids?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type projectPk = 'id';
export type projectId = project[projectPk];
export type projectOptionalAttributes =
  | 'client_name'
  | 'project_value'
  | 'price_type'
  | 'start_date'
  | 'end_date'
  | 'deadline'
  | 'description'
  | 'completion'
  | 'team_head_ids'
  | 'team_member_ids'
  | 'project_manager_ids'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type projectCreationAttributes = Optional<projectAttributes, projectOptionalAttributes>;

export class project
  extends Model<projectAttributes, projectCreationAttributes>
  implements projectAttributes
{
  id!: string;
  workspace_id!: string;
  project_name!: string;
  client_name?: string;
  project_value?: number;
  price_type?: string;
  start_date?: string;
  end_date?: string;
  deadline?: string;
  status!: string;
  priority!: string;
  description?: string;
  completion?: number;
  team_head_ids?: object;
  team_member_ids?: object;
  project_manager_ids?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // project belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project belongsTo workspace via workspace_id
  workspace!: workspace;
  getWorkspace!: Sequelize.BelongsToGetAssociationMixin<workspace>;
  setWorkspace!: Sequelize.BelongsToSetAssociationMixin<workspace, workspaceId>;
  createWorkspace!: Sequelize.BelongsToCreateAssociationMixin<workspace>;

  static initModel(sequelize: Sequelize.Sequelize): typeof project {
    return project.init(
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
        project_name: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        client_name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        project_value: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        price_type: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        start_date: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        end_date: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        deadline: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        status: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        priority: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        completion: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: 0,
        },
        team_head_ids: {
          type: DataTypes.JSONB,
          allowNull: true,
          defaultValue: [],
        },
        team_member_ids: {
          type: DataTypes.JSONB,
          allowNull: true,
          defaultValue: [],
        },
        project_manager_ids: {
          type: DataTypes.JSONB,
          allowNull: true,
          defaultValue: [],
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
        tableName: 'projects',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'idx_projects_created_at',
            fields: [{ name: 'created_at', order: 'DESC' }],
          },
          {
            name: 'idx_projects_is_deleted',
            fields: [{ name: 'is_deleted' }],
          },
          {
            name: 'idx_projects_priority',
            fields: [{ name: 'priority' }],
          },
          {
            name: 'idx_projects_project_manager_ids',
            fields: [{ name: 'project_manager_ids' }],
          },
          {
            name: 'idx_projects_status',
            fields: [{ name: 'status' }],
          },
          {
            name: 'idx_projects_team_head_ids',
            fields: [{ name: 'team_head_ids' }],
          },
          {
            name: 'idx_projects_team_member_ids',
            fields: [{ name: 'team_member_ids' }],
          },
          {
            name: 'idx_projects_workspace_id',
            fields: [{ name: 'workspace_id' }],
          },
          {
            name: 'projects_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
