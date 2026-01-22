import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('drm_keys')
export class DRMKeyEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('bytea')
  keyMaterial: Buffer;

  @Column('varchar')
  keyProvider: 'WIDEVINE' | 'FAIRPLAY' | 'PLAYREADY';

  @Column('varchar', { default: 'ACTIVE' })
  status: 'ACTIVE' | 'DEPRECATED' | 'EXPIRED';

  @CreateDateColumn()
  createdAt: Date;

  @Column('timestamp')
  expiresAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column('text', { nullable: true })
  notes: string;
}
