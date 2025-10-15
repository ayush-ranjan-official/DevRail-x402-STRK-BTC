#[starknet::interface]
pub trait IDevRail402<TContractState> {
    fn pay_for_service(ref self: TContractState, nonce: u256);
    fn withdraw_funds(ref self: TContractState);
    fn set_service_fee(ref self: TContractState, new_fee: u256);
    fn pause(ref self: TContractState);
    fn unpause(ref self: TContractState);
}

#[starknet::contract]
pub mod StarknetDevRail402 {
    use starknet::{ContractAddress, get_caller_address, get_contract_address};
    use starknet::storage::{
        Map, StorageMapReadAccess, StorageMapWriteAccess, StoragePointerReadAccess,
        StoragePointerWriteAccess,
    };

    // --- OpenZeppelin Imports ---
    use openzeppelin_access::ownable::OwnableComponent;
    use openzeppelin_security::pausable::PausableComponent;
    use openzeppelin_token::erc20::interface::{IERC20Dispatcher, IERC20DispatcherTrait};
    
    // Import internal traits for component methods
    use openzeppelin_access::ownable::OwnableComponent::InternalTrait as OwnableInternalTrait;
    use openzeppelin_security::pausable::PausableComponent::InternalTrait as PausableInternalTrait;

    // --- Component Declarations ---
    component!(path: OwnableComponent, storage: ownable, event: OwnableEvent);
    component!(path: PausableComponent, storage: pausable, event: PausableEvent);

    // --- Component ABI Implementations ---
    #[abi(embed_v0)]
    impl OwnableImpl = OwnableComponent::OwnableImpl<ContractState>;
    impl OwnableInternalImpl = OwnableComponent::InternalImpl<ContractState>;

    #[abi(embed_v0)]
    impl PausableImpl = PausableComponent::PausableImpl<ContractState>;
    impl PausableInternalImpl = PausableComponent::InternalImpl<ContractState>;

    // --- Storage ---
    #[storage]
    struct Storage {
        #[substorage(v0)]
        ownable: OwnableComponent::Storage,
        #[substorage(v0)]
        pausable: PausableComponent::Storage,
        
        // --- Custom Storage ---
        payment_token_address: ContractAddress,
        service_fee: u256,
        nonce_used: Map<u256, bool>,
    }

    // --- Events ---
    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        #[flat]
        OwnableEvent: OwnableComponent::Event,
        #[flat]
        PausableEvent: PausableComponent::Event,
        PaymentMade: PaymentMade,
    }

    #[derive(Drop, starknet::Event)]
    struct PaymentMade {
        #[key]
        payer: ContractAddress,
        #[key]
        nonce: u256,
        amount: u256,
    }

    #[constructor]
    fn constructor(
        ref self: ContractState, 
        owner: ContractAddress, 
        payment_token: ContractAddress,
        initial_fee: u256
    ) {
        self.ownable.initializer(owner);
        self.payment_token_address.write(payment_token);
        self.service_fee.write(initial_fee);
    }

    #[abi(embed_v0)]
    impl DevRail402Impl of super::IDevRail402<ContractState> {
        
        fn pay_for_service(ref self: ContractState, nonce: u256) {
            self.pausable.assert_not_paused();
            assert(!self.nonce_used.read(nonce), 'DevRail: Nonce already used');

            let caller = get_caller_address();
            let token_address = self.payment_token_address.read();
            let fee = self.service_fee.read();
            
            let token_dispatcher = IERC20Dispatcher { contract_address: token_address };
            token_dispatcher.transfer_from(caller, get_contract_address(), fee);

            self.nonce_used.write(nonce, true);
            self.emit(Event::PaymentMade(PaymentMade { payer: caller, nonce, amount: fee }));
        }

        fn withdraw_funds(ref self: ContractState) {
            self.ownable.assert_only_owner();
            let owner = self.ownable.owner();
            let token_address = self.payment_token_address.read();
            let token_dispatcher = IERC20Dispatcher { contract_address: token_address };
            let balance = token_dispatcher.balance_of(get_contract_address());
            
            assert(balance > 0, 'DevRail: No funds to withdraw');
            token_dispatcher.transfer(owner, balance);
        }
        
        // --- Admin Functions ---
        fn set_service_fee(ref self: ContractState, new_fee: u256) {
            self.ownable.assert_only_owner();
            self.service_fee.write(new_fee);
        }

        fn pause(ref self: ContractState) {
            self.ownable.assert_only_owner();
            self.pausable.pause();
        }

        fn unpause(ref self: ContractState) {
            self.ownable.assert_only_owner();
            self.pausable.unpause();
        }
    }
}

