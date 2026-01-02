import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { user, userId } from './user';
import type { project, projectId } from './project';

export interface project_taskAttributes {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  estimated_hr?: string;
  actual_hr?: string;
  assignee_ids?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type project_taskPk = 'id';
export type project_taskId = project_task[project_taskPk];
export type project_taskOptionalAttributes =
  | 'description'
  | 'estimated_hr'
  | 'actual_hr'
  | 'assignee_ids'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type project_taskCreationAttributes = Optional<
  project_taskAttributes,
  project_taskOptionalAttributes
>;

export class project_task
  extends Model<project_taskAttributes, project_taskCreationAttributes>
  implements project_taskAttributes
{
  id!: string;
  project_id!: string;
  title!: string;
  description?: string;
  status!: string;
  priority!: string;
  estimated_hr?: string;
  actual_hr?: string;
  assignee_ids?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // project_task belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project_task belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project_task belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project_task belongsTo project via project_id
  project!: project;
  getProject!: Sequelize.BelongsToGetAssociationMixin<project>;
  setProject!: Sequelize.BelongsToSetAssociationMixin<project, projectId>;
  createProject!: Sequelize.BelongsToCreateAssociationMixin<project>;

  static initModel(sequelize: Sequelize.Sequelize): typeof project_task {
    return project_task.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        project_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'projects',
            key: 'id',
          },
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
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
        estimated_hr: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        actual_hr: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        assignee_ids: {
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
        tableName: 'project_tasks',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'project_tasks_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
          {
            name: 'idx_project_tasks_project_id',
            fields: [{ name: 'project_id' }],
          },
          {
            name: 'idx_project_tasks_status',
            fields: [{ name: 'status' }],
          },
          {
            name: 'idx_project_tasks_priority',
            fields: [{ name: 'priority' }],
          },
          {
            name: 'idx_project_tasks_created_at',
            fields: [{ name: 'created_at', order: 'DESC' }],
          },
          {
            name: 'idx_project_tasks_is_deleted',
            fields: [{ name: 'is_deleted' }],
          },
        ],
      }
    );
  }
}
