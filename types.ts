export enum UserRole {
  ADMIN = 'admin',
  GUARD = 'guard'
}

export enum VehicleType {
  CAR = 'car',
  MOTORBIKE = 'motorbike',
  TAXI_WIN = 'taxi_win', // For employees without vehicles
  WALK = 'walk'
}

export interface AppUser {
  id: string;
  username: string;
  role: UserRole;
  full_name: string;
}

export interface Employee {
  id: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  department: string;
  position: string;
  photo_url?: string;
  vehicles?: Vehicle[];
}

export interface Vehicle {
  id: string;
  employee_id: string;
  plate_number: string;
  vehicle_type: VehicleType;
  model_color: string;
  photo_url?: string;
}

export interface AccessLog {
  id: string;
  employee_id: string;
  vehicle_id?: string;
  transport_method: VehicleType;
  check_in_time: string;
  notes?: string;
  employee?: Employee; // Joined
  vehicle?: Vehicle;   // Joined
}
