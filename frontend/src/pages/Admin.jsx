import { useEffect, useState } from 'react';
import { fetchApplications } from '../services/api';
import Table from '../components/Table';

export default function Admin() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [q, setQ] = useState('');
    const [sortBy, setSortBy] = useState('submittedAt');
    const [sortOrder, setSortOrder] = useState('desc');

    async function load() {
        setLoading(true);
        try {
            const data = await fetchApplications({
                page: 1,
                limit: 100,
                q,
                sortBy,
                sortOrder,
            });
            setItems(data.items);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const timeout = setTimeout(() => {
            load();
        }, 250);
        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q, sortBy, sortOrder]);

    const columns = [
        { field: 'fullName', title: 'ФИО', sortable: true },
        { field: 'phone', title: 'Телефон', sortable: false },
        {
            field: 'submittedAt',
            title: 'Отправлено',
            sortable: true,
            render: (value) => new Date(value).toLocaleString(),
        },
        { field: 'description', title: 'Проблема', sortable: false },
    ];

    return (
        <div className="container">
            <div className="header-row">
                <h1>Заявки</h1>
            </div>
            <div className="filters">
                <input
                    type="text"
                    placeholder="Поиск по ФИО, телефону, описанию"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
            </div>
            {loading ? (
                <div>Загрузка...</div>
            ) : (
                <>
                    <Table
                        columns={columns}
                        data={items}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        onSort={(field, order) => {
                            setSortBy(field);
                            setSortOrder(order);
                        }}
                    />
                </>
            )}
        </div>
    );
}
