/**
 * Venue Verification Agent
 * Compares teacher GPS coordinates with venue coordinates
 * Uses Haversine formula for distance calculation
 */

export class VenueAgent {
  constructor() {
    this.name = 'Venue Verification Agent';
  }

  /**
   * Verify teacher location against venue
   * @param {Object} teacherLocation - {latitude, longitude}
   * @param {Object} venue - Venue with latitude, longitude, radius_meters
   * @returns {Object} Verification result
   */
  verify(teacherLocation, venue) {
    const result = {
      agent: this.name,
      venueId: venue.id,
      venueName: venue.name,
      timestamp: new Date().toISOString(),
      verified: false,
      classification: 'unknown',
      distance: null,
      confidence: 0,
      details: {},
    };

    if (!teacherLocation || !teacherLocation.latitude || !teacherLocation.longitude) {
      result.classification = 'no_location';
      result.confidence = 0;
      result.details.message = 'No location data provided by teacher.';
      return result;
    }

    // Calculate distance using Haversine formula
    const distance = this._haversineDistance(
      teacherLocation.latitude,
      teacherLocation.longitude,
      venue.latitude,
      venue.longitude
    );

    result.distance = Math.round(distance);
    const radius = venue.radius_meters || 50;

    if (distance <= radius) {
      result.verified = true;
      result.classification = 'verified';
      result.confidence = 0.95;
      result.details = {
        message: `Teacher is within ${result.distance}m of ${venue.name}. Location verified.`,
        withinRadius: true,
      };
    } else if (distance <= radius * 2) {
      result.verified = false;
      result.classification = 'nearby';
      result.confidence = 0.7;
      result.details = {
        message: `Teacher is ${result.distance}m from ${venue.name}. Close but outside expected radius (${radius}m).`,
        withinRadius: false,
        possibleReasons: ['GPS inaccuracy', 'Adjacent building', 'Moving to venue'],
      };
    } else {
      result.verified = false;
      result.classification = 'mismatch';
      result.confidence = 0.9;
      result.details = {
        message: `Venue mismatch: Teacher is ${result.distance}m from ${venue.name} (expected within ${radius}m).`,
        withinRadius: false,
        severity: distance > radius * 5 ? 'critical' : 'high',
      };
    }

    // Wi-Fi SSID matching (secondary verification)
    if (teacherLocation.wifiSSID && venue.wifi_ssid) {
      if (teacherLocation.wifiSSID === venue.wifi_ssid) {
        result.confidence = Math.min(result.confidence + 0.05, 1.0);
        result.details.wifiVerified = true;
      }
    }

    return result;
  }

  /**
   * Calculate distance between two GPS points using Haversine formula
   * @returns {number} Distance in meters
   */
  _haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth's radius in meters
    const dLat = this._toRadians(lat2 - lat1);
    const dLon = this._toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this._toRadians(lat1)) *
        Math.cos(this._toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  _toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }
}
