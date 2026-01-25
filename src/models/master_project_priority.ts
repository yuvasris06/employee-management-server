import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { project_task, project_taskId } from './project_task';
import type { project, projectId } from './project';

export interface master_project_priorityAttributes {
  id: number;
  name: string;
  description?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type master_project_priorityPk = 'id';
export type master_project_priorityId = master_project_priority[master_project_priorityPk];
export type master_project_priorityOptionalAttributes =
  | 'description'
  | 'is_active'
  | 'created_at'
  | 'updated_at';
export type master_project_priorityCreationAttributes = Optional<
  master_project_priorityAttributes,
  master_project_priorityOptionalAttributes
>;

export class master_project_priority
  extends Model<master_project_priorityAttributes, master_project_priorityCreationAttributes>
  implements master_project_priorityAttributes
{
  id!: number;
  name!: string;
  description?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;

  // master_project_priority hasMany project_task via priority_id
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
  // master_project_priority hasMany project via priority_id
  projects!: project[];
  getProjects!: Sequelize.HasManyGetAssociationsMixin<project>;
  setProjects!: Sequelize.HasManySetAssociationsMixin<project, projectId>;
  addProject!: Sequelize.HasManyAddAssociationMixin<project, projectId>;
  addProjects!: Sequelize.HasManyAddAssociationsMixin<project, projectId>;
  createProject!: Sequelize.HasManyCreateAssociationMixin<project>;
  removeProject!: Sequelize.HasManyRemoveAssociationMixin<project, projectId>;
  removeProjects!: Sequelize.HasManyRemoveAssociationsMixin<project, projectId>;
  hasProject!: Sequelize.HasManyHasAssociationMixin<project, projectId>;
  hasProjects!: Sequelize.HasManyHasAssociationsMixin<project, projectId>;
  countProjects!: Sequelize.HasManyCountAssociationsMixin;

  static initModel(sequelize: Sequelize.Sequelize): typeof master_project_priority {
    return master_project_priority.init(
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
        tableName: 'master_project_priorities',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'master_project_priorities_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
