import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { master_currency, master_currencyId } from './master_currency';
import type { master_project_priority, master_project_priorityId } from './master_project_priority';
import type { master_project_status, master_project_statusId } from './master_project_status';
import type { project_manager, project_managerId } from './project_manager';
import type { project_team_head, project_team_headId } from './project_team_head';
import type { project_team_member, project_team_memberId } from './project_team_member';
import type { user, userId } from './user';
import type { workspace, workspaceId } from './workspace';

export interface projectAttributes {
  id: string;
  workspace_id: string;
  project_name: string;
  client_name?: string;
  project_value?: number;
  price_type?: string; // Deprecated: Use price_type_id instead
  start_date?: string;
  end_date?: string;
  deadline?: string;
  status?: string; // Deprecated: Use status_id instead
  priority?: string; // Deprecated: Use priority_id instead
  description?: string;
  completion?: number;
  team_head_ids?: object; // Deprecated: Use project_team_heads junction table
  team_member_ids?: object; // Deprecated: Use project_team_members junction table
  project_manager_ids?: object; // Deprecated: Use project_managers junction table
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
  status_id: number;
  priority_id: number;
  price_type_id: number;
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
  | 'status'
  | 'priority'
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
  price_type?: string; // Deprecated: Use price_type_id instead
  start_date?: string;
  end_date?: string;
  deadline?: string;
  status?: string; // Deprecated: Use status_id instead
  priority?: string; // Deprecated: Use priority_id instead
  description?: string;
  completion?: number;
  team_head_ids?: object; // Deprecated: Use project_team_heads junction table
  team_member_ids?: object; // Deprecated: Use project_team_members junction table
  project_manager_ids?: object; // Deprecated: Use project_managers junction table
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
  status_id!: number;
  priority_id!: number;
  price_type_id!: number;

  // project belongsTo master_currency via price_type_id
  price_type_master!: master_currency;
  getPrice_type_master!: Sequelize.BelongsToGetAssociationMixin<master_currency>;
  setPrice_type_master!: Sequelize.BelongsToSetAssociationMixin<master_currency, master_currencyId>;
  createPrice_type_master!: Sequelize.BelongsToCreateAssociationMixin<master_currency>;
  // project belongsTo master_project_priority via priority_id
  priority_master!: master_project_priority;
  getPriority_master!: Sequelize.BelongsToGetAssociationMixin<master_project_priority>;
  setPriority_master!: Sequelize.BelongsToSetAssociationMixin<
    master_project_priority,
    master_project_priorityId
  >;
  createPriority_master!: Sequelize.BelongsToCreateAssociationMixin<master_project_priority>;
  // project belongsTo master_project_status via status_id
  status_master!: master_project_status;
  getStatus_master!: Sequelize.BelongsToGetAssociationMixin<master_project_status>;
  setStatus_master!: Sequelize.BelongsToSetAssociationMixin<
    master_project_status,
    master_project_statusId
  >;
  createStatus_master!: Sequelize.BelongsToCreateAssociationMixin<master_project_status>;
  // project hasMany project_manager via project_id
  project_managers!: project_manager[];
  getProject_managers!: Sequelize.HasManyGetAssociationsMixin<project_manager>;
  setProject_managers!: Sequelize.HasManySetAssociationsMixin<project_manager, project_managerId>;
  addProject_manager!: Sequelize.HasManyAddAssociationMixin<project_manager, project_managerId>;
  addProject_managers!: Sequelize.HasManyAddAssociationsMixin<project_manager, project_managerId>;
  createProject_manager!: Sequelize.HasManyCreateAssociationMixin<project_manager>;
  removeProject_manager!: Sequelize.HasManyRemoveAssociationMixin<
    project_manager,
    project_managerId
  >;
  removeProject_managers!: Sequelize.HasManyRemoveAssociationsMixin<
    project_manager,
    project_managerId
  >;
  hasProject_manager!: Sequelize.HasManyHasAssociationMixin<project_manager, project_managerId>;
  hasProject_managers!: Sequelize.HasManyHasAssociationsMixin<project_manager, project_managerId>;
  countProject_managers!: Sequelize.HasManyCountAssociationsMixin;
  // project hasMany project_team_head via project_id
  project_team_heads!: project_team_head[];
  getProject_team_heads!: Sequelize.HasManyGetAssociationsMixin<project_team_head>;
  setProject_team_heads!: Sequelize.HasManySetAssociationsMixin<
    project_team_head,
    project_team_headId
  >;
  addProject_team_head!: Sequelize.HasManyAddAssociationMixin<
    project_team_head,
    project_team_headId
  >;
  addProject_team_heads!: Sequelize.HasManyAddAssociationsMixin<
    project_team_head,
    project_team_headId
  >;
  createProject_team_head!: Sequelize.HasManyCreateAssociationMixin<project_team_head>;
  removeProject_team_head!: Sequelize.HasManyRemoveAssociationMixin<
    project_team_head,
    project_team_headId
  >;
  removeProject_team_heads!: Sequelize.HasManyRemoveAssociationsMixin<
    project_team_head,
    project_team_headId
  >;
  hasProject_team_head!: Sequelize.HasManyHasAssociationMixin<
    project_team_head,
    project_team_headId
  >;
  hasProject_team_heads!: Sequelize.HasManyHasAssociationsMixin<
    project_team_head,
    project_team_headId
  >;
  countProject_team_heads!: Sequelize.HasManyCountAssociationsMixin;
  // project hasMany project_team_member via project_id
  project_team_members!: project_team_member[];
  getProject_team_members!: Sequelize.HasManyGetAssociationsMixin<project_team_member>;
  setProject_team_members!: Sequelize.HasManySetAssociationsMixin<
    project_team_member,
    project_team_memberId
  >;
  addProject_team_member!: Sequelize.HasManyAddAssociationMixin<
    project_team_member,
    project_team_memberId
  >;
  addProject_team_members!: Sequelize.HasManyAddAssociationsMixin<
    project_team_member,
    project_team_memberId
  >;
  createProject_team_member!: Sequelize.HasManyCreateAssociationMixin<project_team_member>;
  removeProject_team_member!: Sequelize.HasManyRemoveAssociationMixin<
    project_team_member,
    project_team_memberId
  >;
  removeProject_team_members!: Sequelize.HasManyRemoveAssociationsMixin<
    project_team_member,
    project_team_memberId
  >;
  hasProject_team_member!: Sequelize.HasManyHasAssociationMixin<
    project_team_member,
    project_team_memberId
  >;
  hasProject_team_members!: Sequelize.HasManyHasAssociationsMixin<
    project_team_member,
    project_team_memberId
  >;
  countProject_team_members!: Sequelize.HasManyCountAssociationsMixin;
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
        status_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: 'master_project_statuses',
            key: 'id',
          },
        },
        priority_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: 'master_project_priorities',
            key: 'id',
          },
        },
        price_type_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: 'master_currencies',
            key: 'id',
          },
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
            name: 'idx_projects_price_type_id',
            fields: [{ name: 'price_type_id' }],
          },
          {
            name: 'idx_projects_priority',
            fields: [{ name: 'priority' }],
          },
          {
            name: 'idx_projects_priority_id',
            fields: [{ name: 'priority_id' }],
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
            name: 'idx_projects_status_id',
            fields: [{ name: 'status_id' }],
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
