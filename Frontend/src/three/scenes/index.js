import earbuds from './earbuds';
import dune from './dune';
import reactor from './reactor';
import watch from './watch';
import bloom from './bloom';
import portfolio, { PORTFOLIO_SCENES } from './portfolio';
import exploded from './exploded';

const products = ['lens', 'headphones', 'phone', 'speaker', 'pen', 'keyswitch', 'grinder', 'bulb', 'wheel', 'drone'];

export const SCENES = {
  earbuds, dune, reactor, watch, bloom,
  ...Object.fromEntries(products.map((name) => [name, exploded(name)])),
  ...Object.fromEntries(PORTFOLIO_SCENES.map((name) => [name, portfolio(name)])),
};
