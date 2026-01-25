import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_information, employee_informationId } from './employee_information';
import type { master_project_priority, master_project_priorityId } from './master_project_priority';
import type { master_task_status, master_task_statusId } from './master_task_status';
import type { project, projectId } from './project';
import type { user, userId } from './user';

export interface project_taskAttributes {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  estimated_hr?: string;
  actual_hr?: string;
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
  assigned_to?: string;
}

export type project_taskPk = 'id';
export type project_taskId = project_task[project_taskPk];
export type project_taskOptionalAttributes =
  | 'description'
  | 'estimated_hr'
  | 'actual_hr'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at'
  | 'assigned_to';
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
  estimated_hr?: string;
  actual_hr?: string;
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
  assigned_to?: string;

  // project_task belongsTo employee_information via assigned_to
  assigned_to_employee_information!: employee_information;
  getAssigned_to_employee_information!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setAssigned_to_employee_information!: Sequelize.BelongsToSetAssociationMixin<
    employee_information,
    employee_informationId
  >;
  createAssigned_to_employee_information!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // project_task belongsTo master_project_priority via priority_id
  priority!: master_project_priority;
  getPriority!: Sequelize.BelongsToGetAssociationMixin<master_project_priority>;
  setPriority!: Sequelize.BelongsToSetAssociationMixin<
    master_project_priority,
    master_project_priorityId
  >;
  createPriority!: Sequelize.BelongsToCreateAssociationMixin<master_project_priority>;
  // project_task belongsTo master_task_status via status_id
  status!: master_task_status;
  getStatus!: Sequelize.BelongsToGetAssociationMixin<master_task_status>;
  setStatus!: Sequelize.BelongsToSetAssociationMixin<master_task_status, master_task_statusId>;
  createStatus!: Sequelize.BelongsToCreateAssociationMixin<master_task_status>;
  // project_task belongsTo project via project_id
  project!: project;
  getProject!: Sequelize.BelongsToGetAssociationMixin<project>;
  setProject!: Sequelize.BelongsToSetAssociationMixin<project, projectId>;
  createProject!: Sequelize.BelongsToCreateAssociationMixin<project>;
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
        estimated_hr: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        actual_hr: {
          type: DataTypes.STRING(50),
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
        status_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: 'master_task_statuses',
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
        assigned_to: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
        },
      },
      {
        sequelize,
        tableName: 'project_tasks',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'idx_project_tasks_assigned_to',
            fields: [{ name: 'assigned_to' }],
          },
          {
            name: 'idx_project_tasks_created_at',
            fields: [{ name: 'created_at', order: 'DESC' }],
          },
          {
            name: 'idx_project_tasks_is_deleted',
            fields: [{ name: 'is_deleted' }],
          },
          {
            name: 'idx_project_tasks_priority_id',
            fields: [{ name: 'priority_id' }],
          },
          {
            name: 'idx_project_tasks_project_id',
            fields: [{ name: 'project_id' }],
          },
          {
            name: 'idx_project_tasks_status_id',
            fields: [{ name: 'status_id' }],
          },
          {
            name: 'project_tasks_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
