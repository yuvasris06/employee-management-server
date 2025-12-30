import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { announcement, announcementId } from './announcement';
import type { user, userId } from './user';

export interface announcement_attachmentAttributes {
  id: string;
  announcement_id: string;
  document_url: string;
  file_name?: string;
  file_size?: number;
  file_type?: string;
  meta_data?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type announcement_attachmentPk = 'id';
export type announcement_attachmentId = announcement_attachment[announcement_attachmentPk];
export type announcement_attachmentOptionalAttributes =
  | 'file_name'
  | 'file_size'
  | 'file_type'
  | 'meta_data'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type announcement_attachmentCreationAttributes = Optional<
  announcement_attachmentAttributes,
  announcement_attachmentOptionalAttributes
>;

export class announcement_attachment
  extends Model<announcement_attachmentAttributes, announcement_attachmentCreationAttributes>
  implements announcement_attachmentAttributes
{
  id!: string;
  announcement_id!: string;
  document_url!: string;
  file_name?: string;
  file_size?: number;
  file_type?: string;
  meta_data?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // announcement_attachment belongsTo announcement via announcement_id
  announcement!: announcement;
  getAnnouncement!: Sequelize.BelongsToGetAssociationMixin<announcement>;
  setAnnouncement!: Sequelize.BelongsToSetAssociationMixin<announcement, announcementId>;
  createAnnouncement!: Sequelize.BelongsToCreateAssociationMixin<announcement>;
  // announcement_attachment belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // announcement_attachment belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // announcement_attachment belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;

  static initModel(sequelize: Sequelize.Sequelize): typeof announcement_attachment {
    return announcement_attachment.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        announcement_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'announcements',
            key: 'id',
          },
        },
        document_url: {
          type: DataTypes.STRING(500),
          allowNull: false,
        },
        file_name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        file_size: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        file_type: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        meta_data: {
          type: DataTypes.JSONB,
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
        tableName: 'announcement_attachments',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'announcement_attachments_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
          {
            name: 'idx_announcement_attachments_announcement_id',
            fields: [{ name: 'announcement_id' }],
          },
        ],
      }
    );
  }
}
