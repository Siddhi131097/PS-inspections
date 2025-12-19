import { Model } from '@nozbe/watermelondb';
import { field, json, date, readonly } from '@nozbe/watermelondb/decorators';

export default class Site extends Model {
  static table = 'sites';

  @field('server_id') serverId;
  @field('name') name;
  @field('external_site_id') externalSiteId;
  @field('user_id') userId;

  // JSON fields
  @json('address', sanitizeJson) address;

  // Sync metadata
  @field('is_dirty') isDirty;
  @readonly @date('synced_at') syncedAt;
  @readonly @date('created_at') createdAt;
  @readonly @date('updated_at') updatedAt;

  // Helper method to convert to GraphQL-like format
  toGraphQLFormat() {
    return {
      _id: this.serverId,
      name: this.name,
      externalSiteId: this.externalSiteId,
      userId: this.userId,
      address: this.address,
    };
  }
}

// Sanitize function for JSON fields
function sanitizeJson(json) {
  return json || null;
}

