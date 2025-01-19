interface VehicleCheck {
  by: string;
  evidence_1: string;
  evidence_2: string;
}

interface DriverCheck {
  by: string;
}

interface Approval {
  by: string;
  document: string;
}

interface CheckNormalVehicleParam {
  status: string;
  organization: number;
  vehicle: number;
  check: VehicleCheck;
}

interface CheckApproveVehicleParam extends CheckNormalVehicleParam {
  approval: Approval;
}

interface CheckNormalDriverParam {
  status: string;
  organization: number;
  driver: number;
  check: DriverCheck;
}

interface CheckApproveDriverParam extends CheckNormalDriverParam {
  approval: Approval;
}

export interface NormalState {
  organization?: number;
  vehicle?: number;
  vehicle_status?: string;
  vehicle_check?: VehicleCheck;
  vehicle_approval?: Approval;
  driver?: number;
  driver_status?: string;
  driver_check?: DriverCheck;
  driver_approval?: Approval;
}

export interface FinalState {
  organization: number;
  vehicle: number;
  vehicle_status: string;
  vehicle_check: VehicleCheck;
  vehicle_approval?: Approval;
  driver: number;
  driver_status: string;
  driver_check: DriverCheck;
  driver_approval?: Approval;
}

class Normal {
  private state?: NormalState;
  // private state?: NormalState = {
  //   organization: 1,
  //   vehicle: 1,
  //   vehicle_status: 'ok',
  //   vehicle_check: {},
  // };

  reset(): NormalState {
    this.state = {};

    return { ...this.state };
  }

  getOrganization(): number {
    if (!this.state?.organization) {
      throw new Error('undefined organization');
    }

    return this.state.organization;
  }

  checkNormalVehicle(param: CheckNormalVehicleParam) {
    if (!this.state) {
      throw new Error('invalid normal state');
    }

    if (param.status !== 'ok') {
      throw new Error('normal status must be ok');
    }

    this.state.organization = param.organization;
    this.state.vehicle = param.vehicle;
    this.state.vehicle_status = param.status;
    this.state.vehicle_check = param.check;
  }

  checkApproveVehicle(param: CheckApproveVehicleParam) {
    if (!this.state) {
      throw new Error('invalid normal state');
    }

    this.state.organization = param.organization;
    this.state.vehicle = param.vehicle;
    this.state.vehicle_status = param.status;
    this.state.vehicle_check = param.check;
    this.state.vehicle_approval = param.approval;
  }

  checkNormalDriver(param: CheckNormalDriverParam) {
    if (!this.state) {
      throw new Error('invalid normal state');
    }

    if (param.status !== 'ok') {
      throw new Error('normal status must be ok');
    }

    if (this.state.organization !== param.organization) {
      throw new Error('invalid organization');
    }

    this.state.driver = param.driver;
    this.state.driver_status = param.status;
    this.state.driver_check = param.check;
  }

  checkApproveDriver(param: CheckApproveDriverParam) {
    if (!this.state) {
      throw new Error('invalid normal state');
    }

    if (this.state.organization !== param.organization) {
      throw new Error('invalid organization');
    }

    this.state.driver = param.driver;
    this.state.driver_status = param.status;
    this.state.driver_check = param.check;
    this.state.driver_approval = param.approval;
  }

  finalize(): FinalState {
    if (!this.state?.organization) {
      throw new Error('invalid organization');
    }
    if (!this.state?.vehicle) {
      throw new Error('invalid vehicle');
    }
    if (!this.state?.vehicle_status) {
      throw new Error('invalid vehicle_status');
    }
    if (!this.state?.vehicle_check) {
      throw new Error('invalid vehicle_check');
    }
    if (!this.state?.driver) {
      throw new Error('invalid driver');
    }
    if (!this.state?.driver_status) {
      throw new Error('invalid driver_status');
    }
    if (!this.state?.driver_check) {
      throw new Error('invalid driver_check');
    }

    return {
      organization: this.state.organization,
      vehicle: this.state.vehicle,
      vehicle_status: this.state.vehicle_status,
      vehicle_check: this.state.vehicle_check,
      vehicle_approval: this.state.vehicle_approval,
      driver: this.state.driver,
      driver_status: this.state.driver_status,
      driver_check: this.state.driver_check,
      driver_approval: this.state.driver_approval,
    };
  }
}
export const normal = new Normal();
