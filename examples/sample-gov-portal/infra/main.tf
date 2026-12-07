# Synthetic Terraform demo fixture with intentional IaC security findings
resource "azurerm_storage_account" "public_portal" {
  name                      = "synpublicportal01"
  min_tls_version           = "TLS1_0"
  enable_https_traffic_only = false
  allow_nested_items_to_be_public = true
}

resource "azurerm_storage_container" "media" {
  name                  = "citizen-media"
  storage_account_name  = azurerm_storage_account.public_portal.name
  container_access_type = "blob"
}

resource "azurerm_network_security_rule" "admin_ssh" {
  name                       = "allow-ssh"
  direction                  = "Inbound"
  access                     = "Allow"
  protocol                   = "Tcp"
  destination_port_range     = "22"
  source_address_prefix      = "0.0.0.0/0"
}

resource "azurerm_frontdoor_route" "public_ingress" {
  name = "draw-results-public-route"
}
