import { useEffect, useRef } from 'react';

declare const TradingView: any;

export default function TradingViewChart() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scriptId = 'tradingview-widget-script';
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    const initWidget = () => {
      if (typeof TradingView !== 'undefined' && containerRef.current) {
        new TradingView.widget({
          "autosize": true,
          "symbol": "FX_IDC:XAUUSD",
          "interval": "15",
          "timezone": "Asia/Jakarta",
          "theme": "dark",
          "style": "1",
          "locale": "id",
          "toolbar_bg": "#f1f3f6",
          "enable_publishing": false,
          "hide_side_toolbar": false,
          "allow_symbol_change": true,
          "container_id": containerRef.current.id,
          "width": "100%",
          "height": "100%"
        });
      }
    };

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = initWidget;
      document.head.appendChild(script);
    } else if (typeof TradingView !== 'undefined') {
      initWidget();
    }

    return () => {
      // Typically widget清理 by removing container children, 
      // but TV widget adds many things to global. Just being safe.
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, []);

  return (
    <div 
      id="tradingview_widget_container" 
      ref={containerRef} 
      className="w-full h-full min-h-[400px]"
    />
  );
}
