// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LoginForm from '../../client/src/LoginForm.jsx';
import PlanetPanel from '../../client/src/PlanetPanel.jsx';
import SavedList from '../../client/src/SavedList.jsx';
import { PLANETS } from '../../server/planets.js';

afterEach(cleanup);
const mars = PLANETS.find((planet) => planet.id === 'mars');

describe('LoginForm', () => {
  it.each([['Log in', 'login'], ['Create account', 'register']])('"%s" submits in %s mode', async (button, mode) => {
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd!');
    await userEvent.click(screen.getByRole('button', { name: button }));
    expect(onSubmit).toHaveBeenCalledWith(mode, { email: 'a@b.co', password: 'Passw0rd!' });
  });
  it('shows the error when the login fails', async () => {
    render(<LoginForm onSubmit={vi.fn().mockRejectedValue(new Error('Wrong email or password'))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password');
  });
});

describe('PlanetPanel', () => {
  it('shows the facts and recalculates the weight', async () => {
    render(<PlanetPanel planet={mars} />);
    expect(screen.getByText('6,792 km')).toBeInTheDocument();
    const input = screen.getByLabelText('Your weight in kg');
    await userEvent.clear(input);
    expect(screen.getByText('enter a weight above 0.')).toBeInTheDocument();
    await userEvent.type(input, '100');
    expect(screen.getByText('a scale here would show 37.8 kg.')).toBeInTheDocument();
  });
  it('asks a visitor to log in before saving', async () => {
    const onLogin = vi.fn();
    render(<PlanetPanel planet={mars} onLogin={onLogin} />);
    await userEvent.click(screen.getByRole('button', { name: 'Log in to save Mars' }));
    expect(onLogin).toHaveBeenCalled();
  });
  it('saves the planet with its note', async () => {
    const onSave = vi.fn();
    render(<PlanetPanel planet={mars} loggedIn onSave={onSave} />);
    await userEvent.type(screen.getByLabelText('Note (optional)'), 'Red');
    await userEvent.click(screen.getByRole('button', { name: 'Save Mars' }));
    expect(onSave).toHaveBeenCalledWith('mars', 'Red');
  });
  it('shows an error when saving fails', async () => {
    render(<PlanetPanel planet={mars} loggedIn onSave={vi.fn().mockRejectedValue(new Error('Planet already saved'))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save Mars' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Planet already saved');
  });
});

describe('SavedList', () => {
  it('shows a message when nothing is saved', () => {
    render(<SavedList planets={PLANETS} favourites={[]} />);
    expect(screen.getByText(/Nothing saved yet/)).toBeInTheDocument();
  });
  it('lists a saved planet and opens it', async () => {
    const onOpen = vi.fn();
    render(<SavedList planets={PLANETS} favourites={[{ planetId: 'mars', note: 'Red' }]} onOpen={onOpen} />);
    expect(screen.getByText('Red')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Mars' }));
    expect(onOpen).toHaveBeenCalledWith('mars');
  });
});
