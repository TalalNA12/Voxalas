import { SecurityFact } from "./types";

export const AVAILABLE_FACTS: SecurityFact[] = [
  { id: 'public_facing_server', label: 'public_facing_server', description: 'Server is accessible directly from the internet' },
  { id: 'port_3389_open', label: 'port_3389_open', description: 'RDP (Remote Desktop) port is open' },
  { id: 'port_22_open', label: 'port_22_open', description: 'SSH port is open' },
  { id: 'port_21_open', label: 'port_21_open', description: 'FTP port is open' },
  { id: 'port_80_open', label: 'port_80_open', description: 'HTTP web port is open' },
  { id: 'service_ftp_detected', label: 'service_ftp_detected', description: 'FTP service is running actively' },
  { id: 'service_http_without_tls', label: 'service_http_without_tls', description: 'Web traffic is unencrypted (HTTP)' },
  { id: 'weak_password_policy', label: 'weak_password_policy', description: 'Passwords are short or simple' },
  { id: 'uses_default_credentials', label: 'uses_default_credentials', description: 'Default admin/password in use' },
  { id: 'no_firewall_enabled', label: 'no_firewall_enabled', description: 'System firewall is turned off' },
  { id: 'firewall_enabled', label: 'firewall_enabled', description: 'System firewall is active' },
  { id: 'many_ports_open', label: 'many_ports_open', description: 'Multiple unnecessary ports are open' },
  { id: 'shared_wifi_network', label: 'shared_wifi_network', description: 'Device is on a public/shared WiFi' },
];