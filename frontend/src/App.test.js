import { render, screen } from '@testing-library/react';
import App from './App';

test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/YouTube AI Summarizer/i);
  expect(linkElement).toBeInTheDocument();
});