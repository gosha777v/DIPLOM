import React, { useState, useEffect } from 'react';
import { API, Order } from '../../services/api';
import './OrderList.css';

const OrderList: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    try {
      const user = await API.user.getCurrentUser();
      const adminMode = user.role === 'admin';

      setIsAdmin(adminMode);
      await loadOrders(adminMode);
    } catch (err) {
      setError('Ошибка при проверке прав пользователя');
      setLoading(false);
    }
  };

  const loadOrders = async (adminMode: boolean = isAdmin) => {
    setLoading(true);

    try {
      const ordersData = adminMode
        ? await API.cargo.getAllOrders()
        : await API.cargo.getUserOrders();

      setOrders(ordersData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при загрузке заказов');
    } finally {
      setLoading(false);
    }
  };

  const approveOrder = async (orderId: number) => {
    try {
      setStatusLoading(true);

      await API.cargo.updateOrderStatus(
        orderId,
        'processed',
        'Заказ одобрен администратором'
      );

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.order_id === orderId
            ? {
                ...order,
                status: 'processed',
                current_status: 'processed',
              }
            : order
        )
      );

      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              status: 'processed',
              current_status: 'processed',
            }
          : prev
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка при одобрении заказа');
    } finally {
      setStatusLoading(false);
    }
  };

  const cancelOrder = async (orderId: number) => {
    try {
      setStatusLoading(true);

      await API.cargo.updateOrderStatus(
        orderId,
        'cancelled',
        'Заказ отклонён администратором'
      );

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.order_id === orderId
            ? {
                ...order,
                status: 'cancelled',
                current_status: 'cancelled',
              }
            : order
        )
      );

      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              status: 'cancelled',
              current_status: 'cancelled',
            }
          : prev
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка при отклонении заказа');
    } finally {
      setStatusLoading(false);
    }
  };

  const getOrderStatus = (order: Order): string => {
    return order.current_status || order.status || 'pending';
  };

  const getStatusColor = (status: string): string => {
    const statusColors: { [key: string]: string } = {
      pending: '#facc15',
      processed: '#22c55e',
      approved: '#22c55e',
      waiting_payment: '#38bdf8',
      paid: '#3b82f6',
      processing: '#a855f7',
      in_transit: '#f97316',
      delivered: '#22c55e',
      cancelled: '#ef4444',
    };

    return statusColors[status] || '#64748b';
  };

  const getStatusText = (status: string): string => {
    const statusTexts: { [key: string]: string } = {
      pending: 'Ожидает обработки',
      processed: 'Обработан',
      approved: 'Обработан',
      waiting_payment: 'Ожидает оплаты',
      paid: 'Оплачен',
      processing: 'В обработке',
      in_transit: 'В пути',
      delivered: 'Доставлен',
      cancelled: 'Отклонён',
    };

    return statusTexts[status] || status;
  };

  if (loading) {
    return <div className="loading">Загрузка заказов...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="order-list">
      <h2>{isAdmin ? 'Все заказы' : 'Мои заказы'}</h2>

      {orders.length === 0 ? (
        <div className="no-orders">
          <p>{isAdmin ? 'Заказов пока нет' : 'У вас пока нет заказов'}</p>
          <a href="/calculator" className="create-order-link">
            Создать первый заказ
          </a>
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map((order: Order) => {
            const status = getOrderStatus(order);

            return (
              <div key={order.order_id} className="order-card">
                <div className="order-header">
                  <h3>Заказ #{order.order_number}</h3>

                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(status) }}
                  >
                    {getStatusText(status)}
                  </span>
                </div>

                <div className="order-info">
                  {isAdmin && order.user_login && (
                    <div className="info-row">
                      <strong>Клиент:</strong>
                      <span>{order.user_login}</span>
                    </div>
                  )}

                  <div className="info-row">
                    <strong>Груз:</strong>
                    <span>{order.cargo_description}</span>
                  </div>

                  <div className="info-row">
                    <strong>Тип груза:</strong>
                    <span>{order.cargo_type_name}</span>
                  </div>

                  <div className="info-row">
                    <strong>Адрес забора:</strong>
                    <span>{order.pickup_address}</span>
                  </div>

                  <div className="info-row">
                    <strong>Адрес доставки:</strong>
                    <span>{order.delivery_address}</span>
                  </div>

                  {order.weight_kg && (
                    <div className="info-row">
                      <strong>Вес:</strong>
                      <span>{order.weight_kg} кг</span>
                    </div>
                  )}

                  {order.volume_m3 && (
                    <div className="info-row">
                      <strong>Объём:</strong>
                      <span>{order.volume_m3} м³</span>
                    </div>
                  )}

                  <div className="info-row">
                    <strong>Стоимость:</strong>
                    <span>{order.total_price.toFixed(2)} руб.</span>
                  </div>

                  <div className="info-row">
                    <strong>Создан:</strong>
                    <span>{new Date(order.created_at).toLocaleDateString('ru-RU')}</span>
                  </div>
                </div>

                <div className="order-actions">
                  <button
                    className="details-btn"
                    onClick={() => setSelectedOrder(order)}
                  >
                    Подробнее
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="order-details-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setSelectedOrder(null)}
            >
              ×
            </button>

            <h3>Заказ #{selectedOrder.order_number}</h3>

            <div className="modal-status">
              <span
                className="status-badge"
                style={{
                  backgroundColor: getStatusColor(getOrderStatus(selectedOrder)),
                }}
              >
                {getStatusText(getOrderStatus(selectedOrder))}
              </span>
            </div>

            <div className="modal-info">
              {isAdmin && selectedOrder.user_login && (
                <div className="info-row">
                  <strong>Клиент:</strong>
                  <span>{selectedOrder.user_login}</span>
                </div>
              )}

              <div className="info-row">
                <strong>ФИО клиента:</strong>
                <span>{selectedOrder.customer_full_name || 'Не указано'}</span>
              </div>

              <div className="info-row">
                <strong>Телефон:</strong>
                <span>{selectedOrder.customer_phone || 'Не указан'}</span>
              </div>

              <div className="info-row">
                <strong>Описание груза:</strong>
                <span>{selectedOrder.cargo_description}</span>
              </div>

              <div className="info-row">
                <strong>Тип груза:</strong>
                <span>{selectedOrder.cargo_type_name}</span>
              </div>

              <div className="info-row">
                <strong>Адрес забора:</strong>
                <span>{selectedOrder.pickup_address}</span>
              </div>

              <div className="info-row">
                <strong>Адрес доставки:</strong>
                <span>{selectedOrder.delivery_address}</span>
              </div>

              <div className="info-row">
                <strong>Вес:</strong>
                <span>{selectedOrder.weight_kg || 0} кг</span>
              </div>

              <div className="info-row">
                <strong>Объём:</strong>
                <span>{selectedOrder.volume_m3 || 0} м³</span>
              </div>

              <div className="info-row">
                <strong>Стоимость:</strong>
                <span>{selectedOrder.total_price.toFixed(2)} руб.</span>
              </div>

              <div className="info-row">
                <strong>Дата создания:</strong>
                <span>
                  {new Date(selectedOrder.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
            </div>

            {isAdmin && (
              <div className="modal-actions">
                <button
                  className="approve-btn"
                  disabled={
                    statusLoading ||
                    getOrderStatus(selectedOrder) === 'processed' ||
                    getOrderStatus(selectedOrder) === 'approved'
                  }
                  onClick={() => approveOrder(selectedOrder.order_id)}
                >
                  {statusLoading ? 'Обработка...' : 'Одобрить'}
                </button>

                <button
                  className="reject-btn"
                  disabled={
                    statusLoading ||
                    getOrderStatus(selectedOrder) === 'cancelled'
                  }
                  onClick={() => cancelOrder(selectedOrder.order_id)}
                >
                  Отклонить
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderList;