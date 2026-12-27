pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/token/ERC20/ERC20Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

contract GLDTokenUpgradable is Initializable, ERC20Upgradeable {
    function initialize(uint256 initialSupply) external initializer {
        __GLDToken_init(true, initialSupply);
    }

    function __GLDToken_init(bool callChain, uint256 initialSupply) internal onlyInitializing {
        if(callChain) {
            __ERC20_init("Gold", "GLD");
        }

        _mint(msg.sender, initialSupply);

    }

}
