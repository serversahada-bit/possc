<!DOCTYPE html>
<html lang="id"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Landing Page</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; background-color: #f3f4f6; }
    .container { max-width: 480px; margin: 0 auto; background-color: #ffffff; min-height: 100vh; overflow-x: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.05); }
  </style>
</head>
<body>
  <div class="container" style="min-height: 100vh; padding-bottom: 50px; position: relative;">
  
    <div style="margin: 1rem 0px; padding: 1.5rem; border: 1px solid rgb(226, 232, 240); border-radius: 12px; background: white; box-shadow: rgba(0, 0, 0, 0.05) 0px 4px 20px; position: relative;">
  <h3 style="font-size: 1.25rem; font-weight: bold; color: rgb(30, 41, 59); margin-bottom: 1rem; text-align: center; position: relative;">Form Pemesanan Online</h3>
  <form action="/api/submit-order" method="POST" style="position: relative;">
    <div style="margin-bottom: 1rem; position: relative;">
      <label style="display: block; font-weight: 600; margin-bottom: 0.5rem; color: rgb(51, 65, 85); font-size: 0.9rem; position: relative;">Nama Lengkap</label>
      <input type="text" name="customer_name" required="" placeholder="Masukkan nama..." style="width: 100%; padding: 0.75rem; border: 1px solid rgb(203, 213, 225); border-radius: 8px; position: relative;">
    </div>
    <div style="margin-bottom: 1rem; position: relative;">
      <label style="display: block; font-weight: 600; margin-bottom: 0.5rem; color: rgb(51, 65, 85); font-size: 0.9rem; position: relative;">Nomor WhatsApp</label>
      <input type="tel" name="customer_phone" required="" placeholder="0812..." style="width: 100%; padding: 0.75rem; border: 1px solid rgb(203, 213, 225); border-radius: 8px; position: relative;">
    </div>
    <div style="margin-bottom: 1rem; position: relative;">
      <label style="display: block; font-weight: 600; margin-bottom: 0.5rem; color: rgb(51, 65, 85); font-size: 0.9rem; position: relative;">Alamat Lengkap</label>
      <textarea name="shipping_address" required="" rows="3" placeholder="Alamat rumah..." style="width: 100%; padding: 0.75rem; border: 1px solid rgb(203, 213, 225); border-radius: 8px; position: relative;"></textarea>
    </div>
    <div style="margin-bottom: 1.5rem; position: relative;">
      
      
    </div>
    <button type="submit" style="width: 100%; padding: 0.875rem; background: rgb(22, 163, 74); color: white; font-weight: bold; border-width: medium; border-style: none; border-color: currentcolor; border-image: initial; border-radius: 8px; font-size: 1rem; cursor: pointer; position: relative;">Pesan Sekarang</button>
  </form>
</div>
  </div>



<script id="scalev-toast-success">
        document.addEventListener("DOMContentLoaded", function() {
          const urlParams = new URLSearchParams(window.location.search);
          if (urlParams.get('success') === 'true') {
            const toast = document.createElement('div');
            toast.innerHTML = '✅ Terimakasih telah membeli produk kami, Cs kami akan menghubungi anda.';
            toast.style.cssText = 'position:fixed; top:20px; left:50%; transform:translateX(-50%); background:#10b981; color:white; padding:15px 25px; border-radius:8px; box-shadow:0 4px 15px rgba(0,0,0,0.2); z-index:9999; font-family:sans-serif; font-weight:bold; text-align:center; transition:opacity 0.5s ease; width:max-content; max-width:90%; line-height:1.5;';
            document.body.appendChild(toast);
            setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 500); }, 5000);
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        });
      </script>
</body></html>