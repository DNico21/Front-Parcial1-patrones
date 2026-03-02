import { http } from "./http";

export function getHealth() {
  // Spring Boot suele tener /actuator/health
  return http("/actuator/health");
}

export function listOrders() {
  return http("/orders");
}

export function createOrder(order) {
  return http("/orders", {
    method: "POST",
    body: JSON.stringify(order),
  });
}

export function deleteOrder(id) {
  return http(`/orders/${id}`, { method: "DELETE" });
}
