import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { announcement_attachment, announcement_attachmentId } from './announcement_attachment';
import type { user, userId } from './user';
import type { workspace, workspaceId } from './workspace';

export interface announcementAttributes {
  id: string;
  workspace_id: string;
  title: string;
  description?: string;
  scheduled_date?: Date;
  target_type: string;
  target_ids?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type announcementPk = 'id';
export type announcementId = announcement[announcementPk];
export type announcementOptionalAttributes =
  | 'description'
  | 'scheduled_date'
  | 'target_ids'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type announcementCreationAttributes = Optional<
  announcementAttributes,
  announcementOptionalAttributes
>;

export class announcement
  extends Model<announcementAttributes, announcementCreationAttributes>
  implements announcementAttributes
{
  id!: string;
  workspace_id!: string;
  title!: string;
  description?: string;
  scheduled_date?: Date;
  target_type!: string;
  target_ids?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // announcement hasMany announcement_attachment via announcement_id
  announcement_attachments!: announcement_attachment[];
  getAnnouncement_attachments!: Sequelize.HasManyGetAssociationsMixin<announcement_attachment>;
  setAnnouncement_attachments!: Sequelize.HasManySetAssociationsMixin<
    announcement_attachment,
    announcement_attachmentId
  >;
  addAnnouncement_attachment!: Sequelize.HasManyAddAssociationMixin<
    announcement_attachment,
    announcement_attachmentId
  >;
  addAnnouncement_attachments!: Sequelize.HasManyAddAssociationsMixin<
    announcement_attachment,
    announcement_attachmentId
  >;
  createAnnouncement_attachment!: Sequelize.HasManyCreateAssociationMixin<announcement_attachment>;
  removeAnnouncement_attachment!: Sequelize.HasManyRemoveAssociationMixin<
    announcement_attachment,
    announcement_attachmentId
  >;
  removeAnnouncement_attachments!: Sequelize.HasManyRemoveAssociationsMixin<
    announcement_attachment,
    announcement_attachmentId
  >;
  hasAnnouncement_attachment!: Sequelize.HasManyHasAssociationMixin<
    announcement_attachment,
    announcement_attachmentId
  >;
  hasAnnouncement_attachments!: Sequelize.HasManyHasAssociationsMixin<
    announcement_attachment,
    announcement_attachmentId
  >;
  countAnnouncement_attachments!: Sequelize.HasManyCountAssociationsMixin;
  // announcement belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // announcement belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // announcement belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // announcement belongsTo workspace via workspace_id
  workspace!: workspace;
  getWorkspace!: Sequelize.BelongsToGetAssociationMixin<workspace>;
  setWorkspace!: Sequelize.BelongsToSetAssociationMixin<workspace, workspaceId>;
  createWorkspace!: Sequelize.BelongsToCreateAssociationMixin<workspace>;

  static initModel(sequelize: Sequelize.Sequelize): typeof announcement {
    return announcement.init(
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
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        scheduled_date: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        target_type: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        target_ids: {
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
          defaultValue: Sequelize.Sequelize.fn('now'),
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
          defaultValue: Sequelize.Sequelize.fn('now'),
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
        tableName: 'announcements',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'announcements_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
          {
            name: 'idx_announcements_created_at',
            fields: [{ name: 'created_at', order: 'DESC' }],
          },
          {
            name: 'idx_announcements_is_deleted',
            fields: [{ name: 'is_deleted' }],
          },
          {
            name: 'idx_announcements_target_ids',
            fields: [{ name: 'target_ids' }],
          },
          {
            name: 'idx_announcements_target_type',
            fields: [{ name: 'target_type' }],
          },
          {
            name: 'idx_announcements_workspace_id',
            fields: [{ name: 'workspace_id' }],
          },
        ],
      }
    );
  }
}
