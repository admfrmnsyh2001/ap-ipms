interface Organization {
  id: number;
  name: string;
}

interface Vehicle {
  id: number;
  photo: string;
  license_plate: string;
  organization: Organization;
  type: string;
  color: string;
  valid_from: string;
  valid_to: string;
}

interface VehicleCheck {
  evidence_1: string;
  evidence_2: string;
  document?: string;
}

interface Driver {
  id: number;
  identity_no: string;
  name: string;
  photo: string;
  organization: number;
  valid_from: string;
  valid_to: string;
}

interface DriverCheck {
  document?: string;
}

interface Clearance {
  checkpoint: string;
  by: string;
}

type CheckStatus = 'unknown' | 'ok' | 'invalid' | 'expired';
type ClearanceStatus = 'unknown' | 'cleared' | 'rejected' | 'checking' | 'need approval';

export class CheckSession {
  public organization?: Organization;
  public vehicle?: Vehicle;
  public vehicleCheck?: VehicleCheck;
  public driver?: Driver;
  public driverCheck?: DriverCheck;

  get clearanceStatus(): ClearanceStatus {
    if (this.vehicleStatus === 'unknown') {
      return 'unknown';
    }

    if (this.vehicleStatus === 'ok' && this.driverStatus === 'ok') {
      return 'cleared';
    }

    if (this.vehicleStatus === 'invalid' || this.driverStatus === 'invalid') {
      return 'rejected';
    }

    if (this.vehicleStatus === 'expired' || this.driverStatus === 'expired') {
      return 'need approval';
    }

    return 'checking';
  }

  get vehicleStatus(): CheckStatus {
    if (!this.vehicle) {
      return 'unknown';
    }

    const now = new Date();
    const validTo = new Date(`${this.vehicle.valid_to}T23:59:59`);
    const status = now > validTo ? 'expired' : 'ok';
    return status;
  }

  get driverStatus(): CheckStatus {
    if (!this.driver) {
      return 'unknown';
    }

    if (this.driver.organization !== this.organization?.id) {
      return 'invalid';
    }

    const now = new Date();
    const validTo = new Date(`${this.driver.valid_to}T23:59:59`);
    const status = now > validTo ? 'expired' : 'ok';
    return status;
  }

  setVehicle(vehicle: Vehicle): CheckSession {
    const session = this.clone();

    session.organization = vehicle.organization;
    session.vehicle = vehicle;

    return session;
  }

  setDriver(driver: Driver): CheckSession {
    const session = this.clone();

    session.driver = driver;

    return session;
  }

  checkVehicle(vehicleCheck: VehicleCheck): CheckSession {
    if (this.vehicleStatus !== 'ok' && !vehicleCheck.document) {
      throw new Error('vehicle need additional document');
    }

    const session = this.clone();

    session.vehicleCheck = vehicleCheck;

    return session;
  }

  checkDriver(driverCheck: DriverCheck): CheckSession {
    if (this.driverStatus !== 'ok' && !driverCheck.document) {
      throw new Error('driver need additional document');
    }

    const session = this.clone();

    session.driverCheck = driverCheck;

    return session;
  }

  private clone(): CheckSession {
    const session = new CheckSession();
    Object.assign(session, this);
    return session;
  }
}
