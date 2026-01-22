import { Model, DataTypes, Sequelize } from 'sequelize';

export interface WebAuthnCredentialAttributes {
  id: string;
  userId: string;
  publicKey: string;
  counter: number;
  credentialId: Buffer;
  transports: string[];
  createdAt: Date;
  lastUsedAt?: Date;
  aaguid?: string;
  userAgent?: string;
}

export class WebAuthnCredentialModel
  extends Model<WebAuthnCredentialAttributes>
  implements WebAuthnCredentialAttributes
{
  public id!: string;
  public userId!: string;
  public publicKey!: string;
  public counter!: number;
  public credentialId!: Buffer;
  public transports!: string[];
  public createdAt!: Date;
  public lastUsedAt?: Date;
  public aaguid?: string;
  public userAgent?: string;

  public static initialize(sequelize: Sequelize) {
    WebAuthnCredentialModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'user_id',
        },
        publicKey: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: 'public_key',
        },
        counter: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        credentialId: {
          type: DataTypes.BLOB,
          allowNull: false,
          field: 'credential_id',
        },
        transports: {
          type: DataTypes.JSON,
          allowNull: true,
          defaultValue: [],
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
          field: 'created_at',
        },
        lastUsedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'last_used_at',
        },
        aaguid: {
          type: DataTypes.STRING(36),
          allowNull: true,
        },
        userAgent: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'user_agent',
        },
      },
      {
        sequelize,
        tableName: 'webauthn_credentials',
        timestamps: false,
        indexes: [
          {
            fields: ['user_id'],
          },
          {
            fields: ['credential_id'],
            unique: true,
          },
        ],
      }
    );
  }
}

export default WebAuthnCredentialModel;
