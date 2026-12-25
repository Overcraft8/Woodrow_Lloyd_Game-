



Budget = function(budget) {

    Q = window.dendryUI.dendryEngine.state.qualities;

    var crown_revenue = budget.revenue ?? budget.revenue ?? {};
    var crown_expense = budget.expenditure ?? budget.Expenditure ?? {};

    function format_name(name) {
        return Q.short_cc_names?.[name] ||
            name.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
    }

    function sum_values(obj) {
        if (obj === null || obj === undefined) return 0;

        if (typeof obj === 'object') {
            return Object.values(obj).reduce(
                (sum, value) => sum + sum_values(value), 0
            );
        }

        var amount = Number(obj);
        return Number.isFinite(amount) ? amount : 0;
    }

    function generate_rows(obj, type, depth = 0) {

        var html = '';
        var category_color = type === 'revenue' ? '#25834a' : '#c0392b';

        Object.entries(obj).forEach(([name, value]) => {

            if (value === null || value === undefined) return;

            if (typeof value === 'object') {

                if (sum_values(value) === 0) return;

                var subtotal = sum_values(value);

                html += `
                    <tr>
                        <td colspan="2" style="padding:0;">

                            <details>

                                <summary style="
                                    cursor:pointer;
                                    padding:8px 6px 8px ${6 + depth * 12}px;
                                    color:${category_color};
                                    border-bottom:1px solid rgba(128,128,128,0.2);
                                ">

                                    <strong>${format_name(name)}</strong>

                                    <strong style="float:right;">
                                        ${subtotal}
                                    </strong>

                                </summary>

                                <div style="
                                    padding-left:${12 + depth * 12}px;
                                ">

                                    <table style="
                                        width:100%;
                                        table-layout:fixed;
                                    " class="budget_table">

                                        <tbody>
                                            ${generate_rows(value, type, depth + 1)}
                                        </tbody>

                                    </table>

                                </div>

                            </details>

                        </td>
                    </tr>
                `;

            } else {

                // Skip zero-valued entries
                if (Number(value) === 0) return;

                html += `
                    <tr style="font-size:0.85em;">

                        <td style="
                            padding:6px 6px 6px ${12 + depth * 12}px;
                            color:${category_color};
                        ">
                            <strong>${format_name(name)}</strong>
                        </td>

                        <td style="
                            text-align:right;
                            padding:6px;
                            color:${category_color};
                        ">
                            <strong>${value}</strong>
                        </td>

                    </tr>
                `;
            }
        });

        return html;
    }

    var total_revenue = sum_values(crown_revenue);
    var total_expense = sum_values(crown_expense);

    var revenue_rows = generate_rows(crown_revenue, 'revenue');
    var expense_rows = generate_rows(crown_expense, 'expense');

    var profit = budget.profit ?? budget.Profit ??
        (total_revenue - total_expense);

    return `

        <div style="
            display:flex;
            gap:15px;
            width:100%;
            flex-wrap:wrap;
        ">

            <div style="flex:1; min-width:220px;">

                <h3>Revenue</h3>

                <table style="width:100%; table-layout:fixed;"
                    class="budget_table">

                    <thead>
                        <tr>
                            <th style="text-align:left;">Source</th>
                            <th style="text-align:right;">Amount</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${revenue_rows}
                    </tbody>

                </table>

            </div>

            <div style="flex:1; min-width:220px;">

                <h3>Expenses</h3>

                <table style="width:100%; table-layout:fixed;"
                    class="budget_table">

                    <thead>
                        <tr>
                            <th style="text-align:left;">Purpose</th>
                            <th style="text-align:right;">Amount</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${expense_rows}
                    </tbody>

                </table>

            </div>

        </div>

        <div style="margin-top:20px;">

            <table style="
                width:100%;
                border-top:2px solid;
                table-layout:fixed;
            ">

                <tbody>

                    <tr>
                        <td><strong>Total Revenue</strong></td>
                        <td style="text-align:right;">
                            <strong>${total_revenue}</strong>
                        </td>
                    </tr>

                    <tr>
                        <td><strong>Total Expenses</strong></td>
                        <td style="text-align:right;">
                            <strong>${total_expense}</strong>
                        </td>
                    </tr>

                </tbody>

            </table>

        </div>

        <div style="
            margin-top:12px;
            padding-top:8px;
            border-top:1px solid;
        ">

            <strong>Annual Return</strong>

            <span style="float:right;">
                <strong>${profit}</strong>
            </span>

        </div>

    `;
};