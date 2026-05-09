import { Component } from 'react';
import { Button } from 'antd';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ marginBottom: 8 }}>页面发生错误</h2>
          <p style={{ color: '#999', marginBottom: 24, fontSize: 13, maxWidth: 500, margin: '0 auto 24px' }}>
            {this.state.error?.message || '未知错误'}
          </p>
          <Button type="primary" onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/'; }}
            style={{ borderRadius: 20, background: '#111', border: 'none' }}>
            返回首页
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
