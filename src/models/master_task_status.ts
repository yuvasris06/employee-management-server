import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { project_task, project_taskId } from './project_task';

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

  // master_task_status hasMany project_task via status_id
  project_tasks!: project_task[];
  getProject_tasks!: Sequelize.HasManyGetAssociationsMixin<project_task>;
  setProject_tasks!: Sequelize.HasManySetAssociationsMixin<project_task, project_taskId>;
  addProject_task!: Sequelize.HasManyAddAssociationMixin<project_task, project_taskId>;
  addProject_tasks!: Sequelize.HasManyAddAssociationsMixin<project_task, project_taskId>;
  createProject_task!: Sequelize.HasManyCreateAssociationMixin<project_task>;
  removeProject_task!: Sequelize.HasManyRemoveAssociationMixin<project_task, project_taskId>;
  removeProject_tasks!: Sequelize.HasManyRemoveAssociationsMixin<project_task, project_taskId>;
  hasProject_task!: Sequelize.HasManyHasAssociationMixin<project_task, project_taskId>;
  hasProject_tasks!: Sequelize.HasManyHasAssociationsMixin<project_task, project_taskId>;
  countProject_tasks!: Sequelize.HasManyCountAssociationsMixin;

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
