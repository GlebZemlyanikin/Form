export default function Table({ columns, data, sortBy, sortOrder, onSort }) {
    function handleSort(field) {
        if (!onSort) return;
        const nextOrder =
            sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
        onSort(field, nextOrder);
    }

    return (
        <div className="table-wrapper">
            <table className="table">
                <thead>
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={col.field}
                                onClick={() =>
                                    col.sortable !== false &&
                                    handleSort(col.field)
                                }
                                style={{
                                    cursor:
                                        col.sortable !== false
                                            ? 'pointer'
                                            : 'default',
                                }}
                            >
                                {col.title}
                                {sortBy === col.field
                                    ? sortOrder === 'asc'
                                        ? ' ▲'
                                        : ' ▼'
                                    : ''}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row) => (
                        <tr key={row._id}>
                            {columns.map((col) => (
                                <td key={col.field}>
                                    {col.render
                                        ? col.render(row[col.field], row)
                                        : row[col.field]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
