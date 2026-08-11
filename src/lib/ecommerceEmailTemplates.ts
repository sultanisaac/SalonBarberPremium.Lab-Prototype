export const orderCreatedTemplate = (order: any) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Awaiting Payment - Salon Barber Premium</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
    
    <style>
        body { 
            font-family: 'Inter', Arial, sans-serif; 
            background-color: #030001; 
            color: #F5F0EB; 
            margin: 0; 
            padding: 40px 20px; 
            -webkit-font-smoothing: antialiased;
        }
        .container { 
            max-width: 600px; 
            margin: 0 auto; 
            background-color: #111111; 
            border: 1px solid #333333; 
            border-radius: 8px; 
            padding: 40px; 
        }
        .logo { 
            font-family: 'Playfair Display', Georgia, serif; 
            font-size: 28px; 
            font-weight: 700; 
            color: #C9A96E; 
            text-align: center; 
            margin-bottom: 30px; 
            letter-spacing: 2px; 
            text-transform: uppercase;
        }
        .content { 
            line-height: 1.6; 
            color: #DDDDDD; 
            font-size: 15px;
        }
        .footer { 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 1px solid #333333; 
            text-align: center; 
            font-size: 12px; 
            color: #796F76; 
            line-height: 1.5;
        }
        .highlight { 
            color: #C9A96E; 
            font-weight: 600; 
        }
        .details-box { 
            background-color: #1A1A1A; 
            border: 1px solid #333333; 
            padding: 24px; 
            border-radius: 6px; 
            margin: 25px 0; 
        }
        .details-label { 
            color: #796F76; 
            font-size: 11px; 
            text-transform: uppercase; 
            letter-spacing: 1px; 
            display: block; 
            margin-bottom: 4px; 
            font-weight: 600;
        }
        .details-value { 
            color: #F5F0EB; 
            font-size: 15px; 
            margin-top: 0;
        }
        
        .btn-primary {
            display: inline-block;
            background-color: #C9A96E;
            color: #030001;
            padding: 14px 28px;
            text-decoration: none;
            font-weight: 600;
            border-radius: 4px;
            margin-top: 15px;
            font-size: 15px;
            letter-spacing: 0.5px;
            transition: background-color 0.2s ease;
        }
        .btn-primary:hover {
            background-color: #b5955a;
        }
        .receipt-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }
        .receipt-table th, .receipt-table td {
            padding: 12px 0;
            border-bottom: 1px solid #333333;
            text-align: left;
            font-size: 14px;
        }
        .receipt-table th {
            color: #796F76;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: 600;
        }
        .receipt-table td.text-right, .receipt-table th.text-right {
            text-align: right;
        }
        .totals-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }
        .totals-table td {
            padding: 6px 0;
            font-size: 14px;
            text-align: right;
        }
        .totals-table td:first-child {
            color: #796F76;
            padding-right: 20px;
        }
        .totals-table tr.grand-total td {
            padding-top: 12px;
            font-size: 16px;
            font-weight: 600;
            color: #C9A96E;
        }
        .text-center { text-align: center; }
        .mb-0 { margin-bottom: 0; }
        .mt-0 { margin-top: 0; }
    </style>
</head>
<body>
    <div class="container">
        <!-- Logo Header -->
        <div class="logo">
            SBPlab
        </div>

        <!-- Main Content -->
        <div class="content">
            <p>Hello ${order.customer_name},</p>
            
            <p>Thank you for shopping at Salon Barber Premium! We have received your order <span class="highlight">#${order.order_number}</span> and it is currently awaiting payment.</p>

            <!-- Payment Action Area -->
            <div class="text-center" style="margin: 40px 0;">
                <span class="details-label">Total Amount Due</span>
                <h2 style="color: #F5F0EB; font-size: 28px; margin: 5px 0 20px 0; font-weight: 600;">Rp ${order.total.toLocaleString('id-ID')}</h2>
                <a href="${order.xendit_invoice_url}" class="btn-primary">Complete Payment</a>
            </div>

            <!-- Order Summary Box -->
            <div class="details-box">
                <span class="details-label" style="margin-bottom: 15px;">Order Summary</span>
                
                <table class="receipt-table">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th class="text-right">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map((item: any) => `
                        <tr>
                            <td>
                                <span style="color: #796F76; margin-right: 5px;">${item.quantity}x</span> 
                                ${item.product_name}
                            </td>
                            <td class="text-right">Rp ${item.subtotal.toLocaleString('id-ID')}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>

                <table class="totals-table">
                    <tr>
                        <td>Subtotal</td>
                        <td>Rp ${order.subtotal.toLocaleString('id-ID')}</td>
                    </tr>
                    <tr>
                        <td>Shipping (${order.courier_name} - ${order.courier_service})</td>
                        <td>Rp ${order.shipping_cost.toLocaleString('id-ID')}</td>
                    </tr>
                    <tr class="grand-total">
                        <td>Total</td>
                        <td>Rp ${order.total.toLocaleString('id-ID')}</td>
                    </tr>
                </table>
            </div>

            <!-- Shipping Details Box -->
            <div class="details-box">
                <span class="details-label">Shipping Address</span>
                <p class="details-value mb-0">
                    ${order.address_line}<br>
                    ${order.city}, ${order.postal_code}
                </p>
            </div>

            <!-- Closing Notes -->
            <p style="margin-top: 30px; font-size: 14px;">
                If you have already paid, please ignore this email. Your receipt and shipping updates will follow shortly once the payment is confirmed.
            </p>
            
            <p>
                Stay sharp,<br>
                <span class="highlight">The Salon Barber Premium Team</span>
            </p>
        </div>

        <!-- Footer -->
        <div class="footer">
            &copy; ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.<br>
            Please do not reply directly to this email.
        </div>
    </div>
</body>
</html>
`;

export const orderConfirmationTemplate = (order: any) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Received - Salon Barber Premium</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
    
    <style>
        body { 
            font-family: 'Inter', Arial, sans-serif; 
            background-color: #030001; 
            color: #F5F0EB; 
            margin: 0; 
            padding: 40px 20px; 
            -webkit-font-smoothing: antialiased;
        }
        .container { 
            max-width: 600px; 
            margin: 0 auto; 
            background-color: #111111; 
            border: 1px solid #333333; 
            border-radius: 8px; 
            padding: 40px; 
        }
        .logo { 
            font-family: 'Playfair Display', Georgia, serif; 
            font-size: 28px; 
            font-weight: 700; 
            color: #C9A96E; 
            text-align: center; 
            margin-bottom: 30px; 
            letter-spacing: 2px; 
            text-transform: uppercase;
        }
        .content { 
            line-height: 1.6; 
            color: #DDDDDD; 
            font-size: 15px;
        }
        .footer { 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 1px solid #333333; 
            text-align: center; 
            font-size: 12px; 
            color: #796F76; 
            line-height: 1.5;
        }
        
        .highlight-success { 
            color: #4ADE80; /* Using success color from brand guide */
            font-weight: 600; 
        }
        .highlight-gold {
            color: #C9A96E;
            font-weight: 600;
        }
        .details-box { 
            background-color: #1A1A1A; 
            border: 1px solid #333333; 
            padding: 24px; 
            border-radius: 6px; 
            margin: 25px 0; 
        }
        .details-label { 
            color: #796F76; 
            font-size: 11px; 
            text-transform: uppercase; 
            letter-spacing: 1px; 
            display: block; 
            margin-bottom: 4px; 
            font-weight: 600;
        }
        .details-value { 
            color: #F5F0EB; 
            font-size: 15px; 
            margin-top: 0;
        }
        
        .status-badge {
            display: inline-block;
            background-color: rgba(74, 222, 128, 0.1);
            color: #4ADE80;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border: 1px solid rgba(74, 222, 128, 0.2);
            margin-top: 10px;
        }
        .receipt-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }
        .receipt-table th, .receipt-table td {
            padding: 12px 0;
            border-bottom: 1px solid #333333;
            text-align: left;
            font-size: 14px;
        }
        .receipt-table th {
            color: #796F76;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: 600;
        }
        .receipt-table td.text-right, .receipt-table th.text-right {
            text-align: right;
        }
        .totals-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }
        .totals-table td {
            padding: 6px 0;
            font-size: 14px;
            text-align: right;
        }
        .totals-table td:first-child {
            color: #796F76;
            padding-right: 20px;
        }
        .totals-table tr.grand-total td {
            padding-top: 12px;
            font-size: 16px;
            font-weight: 600;
            color: #4ADE80; /* Success green for paid total */
        }
        .text-center { text-align: center; }
        .mb-0 { margin-bottom: 0; }
        .mb-15 { margin-bottom: 15px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">
            SBPlab
        </div>

        <div class="content">
            <p>Hello ${order.customer_name},</p>
            
            <p>Great news! We have <span class="highlight-success">successfully received</span> your payment of Rp ${order.total.toLocaleString('id-ID')} for order <span class="highlight-gold">#${order.order_number}</span>.</p>
            
            <p>We are currently preparing your premium grooming products for shipment.</p>

            <div class="text-center" style="margin: 30px 0;">
                <div class="status-badge">Payment Confirmed - Processing</div>
            </div>

            <div class="details-box">
                <h3 style="color: #F5F0EB; margin-top: 0; font-size: 16px; border-bottom: 1px solid #333; padding-bottom: 10px; margin-bottom: 15px;">Shipping Details</h3>
                
                <div class="mb-15">
                    <span class="details-label">Courier</span>
                    <p class="details-value">${order.courier_name} (${order.courier_service})</p>
                </div>
                
                <div class="mb-15">
                    <span class="details-label">Tracking Number</span>
                    <p class="details-value">${order.tracking_id || 'Generating...'}</p>
                </div>
            </div>

            <div class="details-box">
                <span class="details-label" style="margin-bottom: 15px;">Order Summary</span>
                
                <table class="receipt-table">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th class="text-right">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map((item: any) => `
                        <tr>
                            <td>
                                <span style="color: #796F76; margin-right: 5px;">${item.quantity}x</span> 
                                ${item.product_name}
                            </td>
                            <td class="text-right">Rp ${item.subtotal.toLocaleString('id-ID')}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>

                <table class="totals-table">
                    <tr>
                        <td>Subtotal</td>
                        <td>Rp ${order.subtotal.toLocaleString('id-ID')}</td>
                    </tr>
                    <tr>
                        <td>Shipping</td>
                        <td>Rp ${order.shipping_cost.toLocaleString('id-ID')}</td>
                    </tr>
                    <tr class="grand-total">
                        <td>Total Paid</td>
                        <td>Rp ${order.total.toLocaleString('id-ID')}</td>
                    </tr>
                </table>
            </div>

            <p style="margin-top: 30px; font-size: 14px;">
                We will notify you as soon as your package is handed over to the courier.
            </p>

            <div class="text-center" style="margin: 35px 0;">
                <p style="color: #796F76; font-size: 14px; margin-bottom: 10px;">Need something else to complete your look?</p>
                <a href="${process.env.NEXT_PUBLIC_STORE_URL || 'https://salonbarberpremiumlab-prototype.vercel.app'}/store" class="btn-primary" style="display: inline-block; background-color: #C9A96E; color: #030001; padding: 14px 28px; text-decoration: none; font-weight: 600; border-radius: 4px; font-size: 15px; letter-spacing: 0.5px;">Shop More Products</a>
            </div>
            
            <p>
                Stay sharp,<br>
                <span class="highlight-gold">The Salon Barber Premium Team</span>
            </p>
        </div>

        <div class="footer">
            &copy; ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.<br>
            Please do not reply directly to this email.
        </div>
    </div>
</body>
</html>
`;

export const orderShippedTemplate = (order: any) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Shipped - Salon Barber Premium</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
    
    <style>
        body { 
            font-family: 'Inter', Arial, sans-serif; 
            background-color: #030001; 
            color: #F5F0EB; 
            margin: 0; 
            padding: 40px 20px; 
            -webkit-font-smoothing: antialiased;
        }
        .container { 
            max-width: 600px; 
            margin: 0 auto; 
            background-color: #111111; 
            border: 1px solid #333333; 
            border-radius: 8px; 
            padding: 40px; 
        }
        .logo { 
            font-family: 'Playfair Display', Georgia, serif; 
            font-size: 28px; 
            font-weight: 700; 
            color: #C9A96E; 
            text-align: center; 
            margin-bottom: 30px; 
            letter-spacing: 2px; 
            text-transform: uppercase;
        }
        .content { 
            line-height: 1.6; 
            color: #DDDDDD; 
            font-size: 15px;
        }
        .footer { 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 1px solid #333333; 
            text-align: center; 
            font-size: 12px; 
            color: #796F76; 
            line-height: 1.5;
        }
        
        .highlight-gold {
            color: #C9A96E;
            font-weight: 600;
        }
        .details-box { 
            background-color: #1A1A1A; 
            border: 1px solid #333333; 
            padding: 24px; 
            border-radius: 6px; 
            margin: 25px 0; 
        }
        .details-label { 
            color: #796F76; 
            font-size: 11px; 
            text-transform: uppercase; 
            letter-spacing: 1px; 
            display: block; 
            margin-bottom: 4px; 
            font-weight: 600;
        }
        .details-value { 
            color: #F5F0EB; 
            font-size: 15px; 
            margin-top: 0;
        }
        
        .status-badge {
            display: inline-block;
            background-color: rgba(201, 169, 110, 0.1); /* Gold tint for transit */
            color: #C9A96E;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border: 1px solid rgba(201, 169, 110, 0.2);
            margin-top: 10px;
        }
        
        .btn-primary {
            display: inline-block;
            background-color: #C9A96E;
            color: #030001;
            padding: 14px 28px;
            text-decoration: none;
            font-weight: 600;
            border-radius: 4px;
            font-size: 15px;
            letter-spacing: 0.5px;
            margin-top: 15px;
        }
        
        .text-center { text-align: center; }
        .mb-0 { margin-bottom: 0; }
        .mb-15 { margin-bottom: 15px; }
        .mt-0 { margin-top: 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">
            SBPlab
        </div>

        <div class="content">
            <p>Hello ${order.customer_name},</p>
            
            <p>Your premium grooming essentials are <span class="highlight-gold">officially on their way!</span></p>
            
            <p>Order <span class="highlight-gold">#${order.order_number}</span> has been handed over to ${order.courier_name} and is heading to your address.</p>

            <div class="text-center" style="margin: 30px 0;">
                <div class="status-badge">Package Shipped - In Transit</div>
            </div>

            <div class="details-box">
                <h3 style="color: #F5F0EB; margin-top: 0; font-size: 16px; border-bottom: 1px solid #333; padding-bottom: 10px; margin-bottom: 15px;">Tracking Information</h3>
                
                <div class="mb-15">
                    <span class="details-label">Courier</span>
                    <p class="details-value">${order.courier_name} (${order.courier_service})</p>
                </div>
                
                <div>
                    <span class="details-label">Tracking Number</span>
                    <p class="details-value mb-0">${order.tracking_id || 'Pending...'}</p>
                </div>

                <div class="text-center" style="margin-top: 25px; border-top: 1px solid #333; padding-top: 25px;">
                    <span class="details-label" style="margin-bottom: 10px;">Track your package here</span>
                    <a href="https://biteship.com/track/resi" class="btn-primary">Track My Order</a>
                </div>
            </div>

            <div class="details-box">
                <span class="details-label">Shipping Address</span>
                <p class="details-value mb-0">
                    ${order.address_line}<br>
                    ${order.city}, ${order.postal_code}
                </p>
            </div>

            <p style="margin-top: 30px; font-size: 14px;">
                Thank you for choosing Salon Barber Premium. If you have any questions about your delivery, feel free to reply to this email.
            </p>
            
            <p>
                Stay sharp,<br>
                <span class="highlight-gold">The Salon Barber Premium Team</span>
            </p>
        </div>

        <div class="footer">
            &copy; ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.<br>
            Please do not reply directly to this email unless you have a question about your delivery.
        </div>
    </div>
</body>
</html>
`;

export const adminNewOrderNotification = (order: any) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Order Alert - Salon Barber Premium Admin</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
    
    <style>
        body { 
            font-family: 'Inter', Arial, sans-serif; 
            background-color: #030001; 
            color: #F5F0EB; 
            margin: 0; 
            padding: 40px 20px; 
            -webkit-font-smoothing: antialiased;
        }
        .container { 
            max-width: 600px; 
            margin: 0 auto; 
            background-color: #111111; 
            border: 1px solid #333333; 
            border-radius: 8px; 
            padding: 40px; 
        }
        .logo { 
            font-family: 'Playfair Display', Georgia, serif; 
            font-size: 28px; 
            font-weight: 700; 
            color: #C9A96E; 
            text-align: center; 
            margin-bottom: 30px; 
            letter-spacing: 2px; 
            text-transform: uppercase;
        }
        
        .content { 
            line-height: 1.6; 
            color: #DDDDDD; 
            font-size: 15px;
        }
        .footer { 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 1px solid #333333; 
            text-align: center; 
            font-size: 12px; 
            color: #796F76; 
            line-height: 1.5;
        }
        
        .highlight-gold {
            color: #C9A96E;
            font-weight: 600;
        }
        .highlight-success {
            color: #4ADE80;
            font-weight: 600;
        }
        
        .details-box { 
            background-color: #1A1A1A; 
            border: 1px solid #333333; 
            padding: 24px; 
            border-radius: 6px; 
            margin: 25px 0; 
        }
        .details-label { 
            color: #796F76; 
            font-size: 11px; 
            text-transform: uppercase; 
            letter-spacing: 1px; 
            display: block; 
            margin-bottom: 4px; 
            font-weight: 600;
        }
        .details-value { 
            color: #F5F0EB; 
            font-size: 15px; 
            margin-top: 0;
        }
        
        .status-badge {
            display: inline-block;
            background-color: rgba(74, 222, 128, 0.1);
            color: #4ADE80;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border: 1px solid rgba(74, 222, 128, 0.2);
            margin-top: 10px;
        }
        
        .btn-primary {
            display: inline-block;
            background-color: #C9A96E;
            color: #030001;
            padding: 14px 28px;
            text-decoration: none;
            font-weight: 600;
            border-radius: 4px;
            font-size: 15px;
            letter-spacing: 0.5px;
            margin-top: 15px;
        }
        
        .receipt-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        .receipt-table th, .receipt-table td {
            padding: 12px 0;
            border-bottom: 1px solid #333333;
            text-align: left;
            font-size: 14px;
        }
        .receipt-table th {
            color: #796F76;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: 600;
        }
        .receipt-table td.text-right, .receipt-table th.text-right {
            text-align: right;
        }
        
        /* Utility classes */
        .text-center { text-align: center; }
        .mb-0 { margin-bottom: 0; }
        .mb-15 { margin-bottom: 15px; }
        .grid-2-col {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">
            SBPlab
        </div>

        <div class="content">
            <p>Hello Admin,</p>
            
            <p>A new order has been placed and <span class="highlight-success">successfully paid</span> on the SBP Store.</p>

            <div class="text-center" style="margin: 30px 0;">
                <div class="status-badge">Action Required - Ready to Process</div>
            </div>

            <div class="details-box">
                <h3 style="color: #F5F0EB; margin-top: 0; font-size: 16px; border-bottom: 1px solid #333; padding-bottom: 10px; margin-bottom: 15px;">Order & Customer Details</h3>
                
                <div class="mb-15">
                    <span class="details-label">Order Number</span>
                    <p class="details-value" style="font-weight: 600; color: #C9A96E;">#${order.order_number}</p>
                </div>
                
                <div style="display: flex; flex-wrap: wrap; gap: 20px;">
                    <div style="flex: 1; min-width: 200px;">
                        <span class="details-label">Customer</span>
                        <p class="details-value mb-15">${order.customer_name}</p>
                        
                        <span class="details-label">Total Paid</span>
                        <p class="details-value highlight-success">Rp ${order.total.toLocaleString('id-ID')}</p>
                    </div>
                    <div style="flex: 1; min-width: 200px;">
                        <span class="details-label">Email</span>
                        <p class="details-value mb-15">${order.customer_email}</p>
                        
                        <span class="details-label">Phone</span>
                        <p class="details-value">${order.customer_phone}</p>
                    </div>
                </div>
            </div>

            <div class="details-box">
                <h3 style="color: #F5F0EB; margin-top: 0; font-size: 16px; border-bottom: 1px solid #333; padding-bottom: 10px; margin-bottom: 15px;">Logistics</h3>
                
                <div class="mb-15">
                    <span class="details-label">Courier</span>
                    <p class="details-value">${order.courier_name} (${order.courier_service})</p>
                </div>
                
                <div>
                    <span class="details-label">Tracking ID</span>
                    <p class="details-value mb-0">${order.tracking_id || 'Generating...'}</p>
                </div>
            </div>

            <div class="details-box">
                <span class="details-label" style="margin-bottom: 15px;">Items Ordered</span>
                
                <table class="receipt-table">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th class="text-right">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map((item: any) => `
                        <tr>
                            <td>
                                <span style="color: #796F76; margin-right: 5px;">${item.quantity}x</span> 
                                ${item.product_name}
                            </td>
                            <td class="text-right">Rp ${item.subtotal.toLocaleString('id-ID')}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="text-center" style="margin: 40px 0;">
                <p style="color: #796F76; font-size: 14px; margin-bottom: 10px;">Please check the Admin Dashboard to manage this order.</p>
                <a href="${process.env.NEXT_PUBLIC_STORE_URL || 'https://salonbarberpremiumlab-prototype.vercel.app'}/admin/orders" class="btn-primary">Manage Order in Dashboard</a>
            </div>
            
            <p>
                System Auto-Notification,<br>
                <span class="highlight-gold">SBPlab Platform</span>
            </p>
        </div>

        <div class="footer">
            &copy; ${new Date().getFullYear()} Salon Barber Premium. Internal Admin Communication.<br>
            This is an automated system message.
        </div>
    </div>
</body>
</html>
`;
